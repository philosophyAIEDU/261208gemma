/**
 * 하드웨어 추천 로직 (순수 함수 — 단위 테스트 대상)
 *
 * 원칙
 * - 공식 수치(MedGemma 2 메모리 안내)를 기준으로 판단하되 "실행 보장"은 하지 않습니다.
 * - 공식 자료에 없는 조합은 'needs-test'(테스트 필요)로 표시합니다.
 * - CellGemma는 공식 사양이 확인되지 않아 로컬 실행을 'recommended'로 판정하지 않습니다.
 */

export type OS = 'windows' | 'macos' | 'linux' | 'chromeos' | 'other';
export type GpuKind = 'nvidia' | 'amd' | 'intel' | 'apple' | 'none' | 'unknown';
export type Preference = 'local' | 'cloud' | 'either';
export type Experience = 'beginner' | 'some' | 'developer';

export interface HardwareInput {
  os: OS;
  ramGB: number;
  gpu: GpuKind;
  vramGB: number;
  storageGB: number;
  preference: Preference;
  experience: Experience;
}

export type Feasibility = 'recommended' | 'needs-test' | 'possible-slow' | 'not-recommended';

export interface VariantAssessment {
  variantId: string;
  modelName: string;
  fileFormat: string;
  runtime: string;
  feasibility: Feasibility;
  reasons: string[];
  guide?: { label: string; to: string };
}

export interface Recommendation {
  primary: VariantAssessment | null;
  /** 로컬 실행 가능성 요약 */
  localSummary: string;
  assessments: VariantAssessment[];
  extraPrep: string[];
  cloudAlternative: string;
  guides: { label: string; to: string }[];
  warnings: string[];
}

export const DEFAULT_INPUT: HardwareInput = {
  os: 'windows',
  ramGB: 16,
  gpu: 'nvidia',
  vramGB: 8,
  storageGB: 100,
  preference: 'either',
  experience: 'beginner',
};

const DESKTOP_OS: OS[] = ['windows', 'macos', 'linux'];
/** LiteRT-LM E4B 양자화: 추론 메모리 약 4~5GB, 권장 기기 메모리 12GB 이상 */
const LITERT_MIN_RECOMMENDED_RAM = 12;
const LITERT_INFERENCE_GB = 5;
/** 파일 크기가 공식 확인되지 않아 사이트가 권장하는 여유 공간 (공식 수치 아님) */
const SITE_STORAGE_BUFFER_GB = 20;

function isApple(input: HardwareInput) {
  return input.os === 'macos' && input.gpu === 'apple';
}

export function assessLiteRT(input: HardwareInput): VariantAssessment {
  const reasons: string[] = [];
  let feasibility: Feasibility;
  if (!DESKTOP_OS.includes(input.os)) {
    feasibility = 'not-recommended';
    reasons.push('이 운영체제에서의 LiteRT-LM CLI 실행은 공식 안내에서 확인하지 못했습니다.');
  } else if (input.ramGB >= LITERT_MIN_RECOMMENDED_RAM) {
    feasibility = 'recommended';
    reasons.push(`시스템 메모리 ${input.ramGB}GB — 공식 권장 기기 메모리 12GB 이상을 충족합니다.`);
  } else if (input.ramGB > LITERT_INFERENCE_GB) {
    feasibility = 'possible-slow';
    reasons.push(`시스템 메모리 ${input.ramGB}GB — 추론 메모리(약 4~5GB)보다는 크지만 권장치(12GB)보다 작습니다. 다른 프로그램을 닫고 시도하세요.`);
  } else {
    feasibility = 'not-recommended';
    reasons.push(`시스템 메모리 ${input.ramGB}GB — 추론에 필요한 약 4~5GB를 확보하기 어렵습니다.`);
  }

  if (feasibility !== 'not-recommended') {
    if (input.gpu === 'none' || input.gpu === 'unknown') {
      reasons.push('GPU가 없거나 확인되지 않았습니다 → --backend=cpu 로 시도(느릴 수 있으며, MedGemma 2 공식 CPU 예시는 미확인).');
    } else if (isApple(input)) {
      reasons.push('Apple Silicon 통합 메모리 → --backend=gpu 로 시도. 오류 시 litert-lm 0.20.1 이상인지 확인.');
    } else {
      reasons.push(`${gpuLabel(input.gpu)} GPU → --backend=gpu 로 먼저 시도하고, 실패하면 --backend=cpu 로 실행하세요. 이 GPU와 LiteRT-LM의 호환성은 직접 테스트가 필요합니다.`);
    }
  }
  return {
    variantId: 'medgemma-2-e4b-litert',
    modelName: 'MedGemma 2 E4B 양자화',
    fileFormat: '.litertlm (4비트)',
    runtime: 'LiteRT-LM',
    feasibility,
    reasons,
    guide: { label: '처음 시작하기 (쉬운 4단계)', to: '/start' },
  };
}

export function assessE4BBf16(input: HardwareInput): VariantAssessment {
  const reasons: string[] = [];
  let feasibility: Feasibility = 'not-recommended';
  if (input.gpu === 'nvidia' && input.vramGB >= 24) {
    feasibility = 'recommended';
    reasons.push(`NVIDIA GPU ${input.vramGB}GB — 권장 GPU 메모리 24GB 이상을 충족합니다(추론 메모리 약 18GB).`);
  } else if (input.gpu === 'nvidia' && input.vramGB >= 18) {
    feasibility = 'needs-test';
    reasons.push(`NVIDIA GPU ${input.vramGB}GB — 추론 메모리(약 18GB)에 근접해 여유가 거의 없습니다. 테스트가 필요합니다.`);
  } else if (isApple(input) && input.ramGB >= 32) {
    feasibility = 'needs-test';
    reasons.push(`Apple 통합 메모리 ${input.ramGB}GB — 공식 자료에 없는 조합입니다. 실행을 보장할 수 없어 테스트가 필요합니다.`);
  } else if (input.gpu === 'amd' && input.vramGB >= 24) {
    feasibility = 'needs-test';
    reasons.push('AMD GPU — 공식 자료에서 확인하지 못한 조합입니다(ROCm 등 별도 환경 필요). 테스트가 필요합니다.');
  } else {
    reasons.push('권장 GPU 메모리 24GB 이상 조건을 충족하지 않습니다. 클라우드 GPU를 이용하세요.');
  }
  return {
    variantId: 'medgemma-2-e4b-bf16',
    modelName: 'MedGemma 2 E4B 16비트',
    fileFormat: 'safetensors (BF16)',
    runtime: 'Python (Hugging Face Transformers 등 — 모델 카드 확인)',
    feasibility,
    reasons,
    guide: { label: '다운로드 센터', to: '/download?model=medgemma-2-e4b-bf16' },
  };
}

export function assess26B(input: HardwareInput): VariantAssessment {
  const ok = input.gpu === 'nvidia' && input.vramGB >= 80;
  return {
    variantId: 'medgemma-2-26b-moe',
    modelName: 'MedGemma 2 26B MoE 16비트',
    fileFormat: 'safetensors (BF16)',
    runtime: 'GPU 서버 (Python)',
    feasibility: ok ? 'recommended' : 'not-recommended',
    reasons: ok
      ? [`GPU ${input.vramGB}GB — 권장 GPU 메모리 80GB 이상을 충족합니다(추론 메모리 약 58GB).`]
      : ['추론 메모리 약 58GB, 권장 GPU 메모리 80GB 이상 — 개인 PC가 아닌 연구실 서버·클라우드용입니다. 활성 파라미터가 약 4B여도 전체 26B가 메모리에 올라가야 합니다.'],
    guide: { label: '다운로드 센터', to: '/download?model=medgemma-2-26b-moe' },
  };
}

export function assessCellGemma(input: HardwareInput): VariantAssessment {
  const reasons = ['CellGemma의 공식 하드웨어 요구사항은 확인하지 못했습니다.'];
  let feasibility: Feasibility = 'not-recommended';
  if (input.gpu === 'nvidia' && input.vramGB >= 24) {
    feasibility = 'needs-test';
    reasons.push(`NVIDIA GPU ${input.vramGB}GB — 단순 계산(전체 8B × bf16 ≈ 16GB)으로는 여유가 있으나 공식 수치가 아니므로 테스트가 필요합니다.`);
  } else if (input.gpu === 'nvidia' && input.vramGB >= 16) {
    feasibility = 'needs-test';
    reasons.push(`NVIDIA GPU ${input.vramGB}GB — 가중치만 약 16GB(사이트 추정)라 메모리가 빠듯할 수 있습니다. 테스트가 필요합니다.`);
  } else {
    reasons.push('공식 클라우드 실습(Colab 등) 또는 GPU 서버 이용을 권장합니다.');
  }
  return {
    variantId: 'cellgemma-e4b',
    modelName: 'CellGemma E4B',
    fileFormat: 'safetensors + MLP 디코더',
    runtime: 'Python (Hugging Face Transformers)',
    feasibility,
    reasons,
    guide: { label: 'CellGemma 다운로드·실습', to: '/download?model=cellgemma-e4b' },
  };
}

function gpuLabel(g: GpuKind) {
  return { nvidia: 'NVIDIA', amd: 'AMD', intel: 'Intel', apple: 'Apple', none: '없음', unknown: '알 수 없음' }[g];
}

export function recommend(input: HardwareInput): Recommendation {
  const litert = assessLiteRT(input);
  const assessments = [litert, assessE4BBf16(input), assess26B(input), assessCellGemma(input)];
  const warnings: string[] = [];
  const extraPrep: string[] = [];

  if (input.storageGB < SITE_STORAGE_BUFFER_GB) {
    warnings.push(
      `사용 가능한 저장 공간이 ${input.storageGB}GB입니다. 모델 파일의 정확한 크기는 공식 자료에서 확인하지 못했으므로, 다운로드 전에 저장소 Files 탭의 크기를 꼭 확인하세요. (이 사이트는 최소 ${SITE_STORAGE_BUFFER_GB}GB 여유를 권장 — 공식 수치 아님)`,
    );
  }
  if (input.gpu === 'apple' && input.os !== 'macos') warnings.push('Apple GPU는 macOS에서만 사용됩니다. 입력값을 확인하세요.');

  extraPrep.push('Python 3 설치 및 가상환경 준비');
  extraPrep.push('Hugging Face 계정 생성, MedGemma 2 이용약관(HAI-DEF) 동의, 읽기 토큰 발급');
  if (input.experience === 'beginner') extraPrep.push('처음이라면 “설치 없이 개념 학습(실습 연구실 모드 A)”부터 시작하세요.');
  if (input.gpu === 'nvidia') extraPrep.push('NVIDIA 그래픽 드라이버를 최신으로 업데이트하세요.');

  let primary: VariantAssessment | null = null;
  if (input.preference !== 'cloud') {
    if (litert.feasibility === 'recommended' || litert.feasibility === 'possible-slow') primary = litert;
  }

  const localSummary =
    input.preference === 'cloud'
      ? '클라우드 실행을 선호하셨습니다. 로컬 판정은 참고용으로만 보세요.'
      : primary?.feasibility === 'recommended'
        ? '로컬 실행 가능성이 있습니다 — MedGemma 2 E4B 양자화 모델을 우선 검토하세요. 실제 실행 여부는 테스트가 필요합니다.'
        : primary?.feasibility === 'possible-slow'
          ? '권장 사양보다 낮지만 시도는 해볼 수 있습니다. 느리거나 실패하면 클라우드를 이용하세요.'
          : '현재 사양으로는 로컬 실행을 권장하지 않습니다. 클라우드 실습을 이용하세요.';

  return {
    primary,
    localSummary,
    assessments,
    extraPrep,
    cloudAlternative:
      '공식 클라우드 경로(Google Colab, 공식 데모)를 이용하면 설치 없이 실제 모델을 체험할 수 있습니다. Google 계정이 필요하고, 무료 GPU는 할당 시간과 종류가 제한되며, 유료 요금제를 쓰면 비용이 발생할 수 있습니다.',
    guides: [
      { label: '처음 시작하기 (쉬운 4단계)', to: '/start' },
      { label: 'MedGemma 2 로컬 실행 가이드 (자세히)', to: '/guides/medgemma-2-local' },
      { label: '다운로드 센터', to: '/download' },
      { label: 'AI 실습 연구실 (공식 클라우드 실습)', to: '/lab#mode-b' },
    ],
    warnings,
  };
}

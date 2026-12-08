/**
 * 공개 AI 모델 데이터 타입.
 * 새 모델을 추가하려면 src/data/models/ 에 이 타입을 따르는 파일을 만들고
 * src/data/models/index.ts 의 배열에 등록하세요. 소개 페이지, 다운로드 카드,
 * 비교표, 사이트맵이 자동으로 생성됩니다.
 */

/** 정보의 검증 수준 */
export type VerificationLevel =
  /** 공식 페이지 내용을 확인함 (검색 색인 경유 포함, 출처 표시) */
  | 'official'
  /** 공식 자료가 아닌 언론·2차 자료에서만 확인 */
  | 'secondary'
  /** 개발 요청서에 제시된 값 — 공식 문서와 직접 대조 필요 */
  | 'provided'
  /** 확인하지 못함 */
  | 'unverified';

export interface Fact {
  label: string;
  value: string;
  status: VerificationLevel;
  sourceIds?: string[];
  note?: string;
}

export interface OfficialSource {
  id: string;
  title: string;
  url: string;
  publisher: string;
  kind: 'announcement' | 'model-card' | 'repository' | 'guide' | 'paper' | 'notebook' | 'terms' | 'runtime-docs';
  /** 이 사이트가 마지막으로 내용을 확인한 날짜 (YYYY-MM-DD) */
  lastCheckedAt: string;
  /** 확인 방법 */
  accessNote: string;
}

export interface LicenseInfo {
  name: string;
  /** open-source: OSI 승인 라이선스로 가중치 공개 / custom-terms: 자체 이용약관 */
  category: 'open-source-license' | 'custom-terms';
  url?: string;
  commercialUse: string;
  redistribution: string;
  status: VerificationLevel;
}

export interface MemoryFigure {
  /** 표시용 문자열, 예: "약 4~5GB" */
  label: string;
  /** 차트용 대표값(GB). 미확인이면 undefined */
  gb?: number;
  status: VerificationLevel;
  note?: string;
}

export interface ModelVariant {
  id: string;
  name: string;
  /** Hugging Face 저장소 ID (공식으로 확인된 경우에만) */
  repoId?: string;
  repoUrl?: string;
  precision: string;
  fileFormat: string;
  parameters: Fact;
  modalities: string[];
  downloadSize: MemoryFigure;
  inferenceMemory: MemoryFigure;
  recommendedRam: MemoryFigure;
  recommendedVram: MemoryFigure;
  runtimes: string[];
  gated: boolean;
  notes?: string[];
}

export type Platform = 'windows' | 'macos' | 'linux' | 'colab' | 'mobile';
export type DownloadMethod = 'repository' | 'cli' | 'colab' | 'runtime';

export interface CommandStep {
  id: string;
  title: string;
  /** 어디에 입력하는지 */
  where: string;
  /** 무엇을 하는 명령인지 */
  purpose: string;
  prerequisites: string[];
  /** 셸별 명령어. bash 는 macOS/Linux, powershell 은 Windows */
  commands: { shell: 'bash' | 'powershell' | 'python' | 'any'; code: string }[];
  expectedOutput: string;
  troubleshooting: { problem: string; solution: string }[];
  status: VerificationLevel;
  sourceIds?: string[];
}

export interface DownloadOption {
  id: string;
  variantId: string;
  method: DownloadMethod;
  platforms: Platform[];
  title: string;
  description: string;
  /** 버튼 동작을 명확히 구분: 공식 페이지 이동 / 실제 파일 다운로드 시작 */
  action: { kind: 'open-official-page' | 'start-file-download' | 'open-guide'; label: string; url: string };
  requiresAuth: boolean;
  steps: CommandStep[];
}

export interface RuntimeSupport {
  name: string;
  status: 'supported' | 'not-confirmed' | 'not-applicable';
  detail: string;
  sourceIds?: string[];
}

export interface EducationalUseCase {
  discipline: string;
  title: string;
  objectives: string[];
  method: string[];
  discussion: string[];
  assessment: string[];
}

export interface WorkflowStep {
  title: string;
  description: string;
}

export interface Feature {
  title: string;
  description: string;
  status: VerificationLevel;
  appliesTo?: string;
}

export interface AIModel {
  id: string;
  /** URL 경로에 쓰이는 슬러그: /models/:slug */
  slug: string;
  name: string;
  koreanName: string;
  tagline: string;
  /** 홈 카드에 보이는 핵심 요약 */
  highlights: string[];
  developer: string;
  releaseDate: Fact;
  description: { beginner: string; advanced: string };
  architecture: Fact;
  /** 대화형(채팅) 모델인지 여부. false 면 채팅 UI를 제공하지 않습니다. */
  interaction: 'chat' | 'non-conversational';
  theme: 'teal' | 'blue' | 'gold';
  keyFacts: Fact[];
  features: Feature[];
  workflow?: { title: string; steps: WorkflowStep[] };
  concepts?: { term: string; english: string; explanation: string }[];
  researchCase?: { title: string; summary: string[]; caution: string[]; sourceIds: string[] };
  modelVariants: ModelVariant[];
  supportedModalities: Fact[];
  license: LicenseInfo;
  officialSources: OfficialSource[];
  downloadOptions: DownloadOption[];
  supportedRuntimes: RuntimeSupport[];
  hardwareRequirements: { summary: string; status: VerificationLevel; details: string[] };
  educationalUseCases: EducationalUseCase[];
  limitations: string[];
  verificationStatus: { overall: VerificationLevel; summary: string; unverifiedItems: string[] };
  lastVerifiedAt: string;
  seo: { title: string; description: string; keywords: string[] };
}

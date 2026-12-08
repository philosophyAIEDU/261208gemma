import type { AIModel } from '@/types/model';
import { LAST_CHECKED } from '../sources/meta';

const PENDING_DIRECT = '이 개발 환경에서는 직접 열람 불가 — 검색 색인으로 일부 내용만 대조';

export const cellgemma: AIModel = {
  id: 'cellgemma',
  slug: 'cellgemma',
  name: 'CellGemma',
  koreanName: '셀젬마',
  tagline: '생물학적 개입에 따른 세포 반응을 예측하는 생명과학 연구용 공개 모델',
  highlights: ['생명과학 연구용 AI', '2026년 12월 1일 공개', '세포 반응 예측', 'Gemma 4 E4B 기반', 'Apache 2.0 라이선스'],
  developer: 'Google DeepMind',
  releaseDate: {
    label: '공개일',
    value: '2026년 12월 1일',
    status: 'official',
    sourceIds: ['cg-report'],
    note: '공식 기술 보고서 원문(2026-12-01 표기)을 직접 확인. 요청서 값과 일치.',
  },
  description: {
    beginner:
      'CellGemma는 “세포에 어떤 변화를 주면(약물, 유전자 조작 등) 그 세포의 유전자들이 어떻게 반응할까?”를 예측하도록 학습된 AI입니다. ' +
      '사람과 대화하는 챗봇이 아니라, 정해진 형식의 생물학 데이터를 넣으면 예측 결과를 돌려주는 연구 도구에 가깝습니다. ' +
      '예측은 어디까지나 “실험해 볼 만한 후보”를 좁혀 주는 가설이며, 반드시 실험실에서 검증되어야 합니다.',
    advanced:
      '공식 기술 보고서에 따르면 CellGemma는 Gemma 4 아키텍처 기반의 자기회귀(autoregressive) 모델로, 32개 보류(held-out) 평가 설정에서 달성 가능한 생물학적 신호의 49%를 회복해 집단 평균 기준선(33%)을 넘었다고 보고합니다(동료 심사 전). ' +
      '공식 Hugging Face 모델 카드에 따르면 CellGemma는 Gemma 4 E4B(Dense)를 기반으로 단일세포 RNA-seq 데이터(scBaseCount, HCA, CellxGene)로 사전학습한 뒤 ' +
      '10개의 공개 섭동(perturbation) 데이터셋으로 파인튜닝한 비대화형 모델입니다. 두 단계로 동작합니다. ' +
      '(1) 디코더 전용 언어 모델이 평균 이동(mean-shift) 기준선 대비 잔차로서 “순위가 매겨진 차등 발현 유전자 목록”을 생성하고, ' +
      '(2) 데이터셋별 경량 MLP 디코더가 이 순위 출력과 기준 발현량을 받아 섭동 후 연속적인 유전자 발현값과 log-fold change 벡터로 변환합니다.',
  },
  architecture: {
    label: '기반 아키텍처',
    value: 'Gemma 4 E4B (Dense), 42개 레이어, 16K 토큰 컨텍스트, 텍스트 입력',
    status: 'official',
    sourceIds: ['cg-hf'],
  },
  interaction: 'non-conversational',
  theme: 'teal',
  keyFacts: [
    { label: '개발사', value: 'Google DeepMind', status: 'official', sourceIds: ['cg-hf'] },
    {
      label: '파라미터',
      value: '모델 카드 표기: 전체 약 8B / 유효(effective) 약 4.5B',
      status: 'official',
      sourceIds: ['cg-hf'],
      note: 'E4B의 “E”는 effective(유효) 파라미터를 뜻합니다. 저장·메모리 계산에는 전체 파라미터 기준이 필요합니다.',
    },
    {
      label: '라이선스',
      value: 'Apache 2.0',
      status: 'official',
      sourceIds: ['cg-report'],
      note: '기술 보고서 Code availability: 추론 코드·가중치·토크나이저·디코더를 Apache 2.0으로 Hugging Face(google/cellgemma-e4b)에 공개. 다운로드 전 저장소 표기도 확인하세요.',
    },
    {
      label: '학습 데이터 규모',
      value: '5억 6,400만 개 이상의 단일세포 프로파일(약 5,000억 토큰), 10개 섭동 데이터셋(15,905개 섭동, 235개 세포주)으로 파인튜닝',
      status: 'official',
      sourceIds: ['cg-report', 'cg-hf'],
      note: '기술 보고서 초록 원문 기준.',
    },
    {
      label: '목적',
      value: '약물·사이토카인·유전자 편집 등 생물학적 개입에 따른 세포 반응(유전자 발현 변화) 예측',
      status: 'official',
      sourceIds: ['cg-hf'],
    },
    { label: '사용 방식', value: '비대화형(non-conversational) — 일반 챗봇처럼 사용하지 않습니다', status: 'official', sourceIds: ['cg-hf'] },
  ],
  features: [
    {
      title: '대규모 단일세포 데이터 학습',
      description: '5억 6,400만 개 이상의 세포 상태 데이터(약 5,000억 토큰)로 학습해, 다양한 세포 유형과 상태의 “기본 패턴”을 익혔습니다.',
      status: 'official',
    },
    {
      title: '유전자 발현을 위한 특화 표현',
      description:
        'Gemma 4의 기본 어휘(262,144개)에 사람 단백질 암호화 유전자 19,881개를 각각 하나의 전용 토큰으로 추가했습니다. 세포의 발현 상태는 발현 순위대로 나열한 “세포 문장(cell sentence)”으로 표현됩니다.',
      status: 'official',
    },
    {
      title: '생물학적 맥락을 담은 입력',
      description: '세포의 기준 발현 상태(순위 목록)와 개입 설명(화합물은 SMILES 문자열, 유전자 개입은 텍스트 설명)을 함께 입력합니다. 평균 반응과의 차이(잔차)를 예측하도록 설계되었습니다.',
      status: 'official',
    },
    {
      title: '개입에 따른 발현 변화 예측',
      description: '어떤 유전자가 올라가고 내려갈지 순위를 예측하고, 보조 디코더가 이를 수치(log-fold change)로 변환합니다.',
      status: 'official',
    },
    {
      title: '챗봇과 다른 사용 방식',
      description: '자유로운 질문·답변이 아니라 정해진 데이터 형식과 공식 코드로 사용합니다. 이 사이트는 CellGemma용 채팅 화면을 제공하지 않습니다.',
      status: 'official',
    },
  ],
  workflow: {
    title: 'CellGemma가 연구에 쓰이는 흐름',
    steps: [
      { title: '세포의 초기 상태', description: '실험 전 세포가 어떤 유전자를 얼마나 발현하고 있는지(기준 상태)' },
      { title: '생물학적 개입 정보', description: '세포에 가할 변화 — 약물 처리, 유전자 억제, 신호물질 등' },
      { title: 'CellGemma', description: '학습된 패턴을 바탕으로 반응을 계산' },
      { title: '예측된 유전자 발현 변화', description: '어떤 유전자가 오르고 내릴지에 대한 순위와 수치 — 아직 “가설”' },
      { title: '연구자 검증', description: '실험실 실험으로 확인해야 비로소 증거가 됩니다' },
    ],
  },
  concepts: [
    {
      term: '유전자 발현',
      english: 'Gene expression',
      explanation:
        'DNA에 적힌 유전자 정보가 실제로 “읽혀서” 쓰이는 정도입니다. 같은 사람의 세포라도 간세포와 피부세포는 서로 다른 유전자를 많이 켜고 끕니다. 마치 같은 요리책을 가진 식당들이 서로 다른 메뉴를 만드는 것과 비슷합니다.',
    },
    {
      term: '세포 상태',
      english: 'Cell state',
      explanation: '특정 순간에 세포가 어떤 유전자들을 얼마나 켜고 있는지의 전체 모습입니다. 단일세포 RNA 시퀀싱으로 세포 하나하나의 상태를 측정할 수 있습니다.',
    },
    {
      term: '생물학적 개입',
      english: 'Perturbation',
      explanation: '세포에 일부러 주는 변화입니다. 약물을 처리하거나, 특정 유전자의 작동을 줄이거나, 신호물질(사이토카인)을 넣는 것 등이 해당합니다.',
    },
    {
      term: 'log-fold change',
      english: 'Log fold change',
      explanation: '개입 전과 후의 발현량이 몇 배 달라졌는지를 로그로 나타낸 값입니다. 0이면 변화 없음, 양수면 증가, 음수면 감소입니다.',
    },
  ],
  researchCase: {
    title: '암 연구 관련 실험실 검증 사례 (교육용 요약)',
    summary: [
      'Google DeepMind와 학계 연구 파트너는 CAR T 세포 치료에 잘 반응하지 않는 갑상선암 세포의 문제를 연구 주제로 삼았습니다.',
      '연구진은 CellGemma로 수많은 가상의 개입(유전자 억제, 화합물 처리)을 컴퓨터 안에서 먼저 “시험”해 보고, 면역세포가 암세포를 더 잘 알아볼 수 있게 만드는 후보를 우선순위로 추렸습니다.',
      '이후 실제 실험실의 세포주(배양 세포)에서 일부 후보를 검증했고, 일부 세포주에서는 CAR T 세포의 작용이 개선되었지만 다른 세포주에서는 효과가 제한적이었다고 보고되었습니다.',
      '세 가지 갑상선암 세포주를 대상으로 약 2만 개 유전자 억제와 1만 5천 개 화합물을 가상으로 시험해 후보를 추렸고, 학습·평가에 쓰이지 않은 새 후보를 실험실에서 검증했습니다.',
      '수치와 세부 내용은 동료 심사(peer review)를 거치지 않은 기술 보고서 기준입니다. 보고서 스스로도 이를 “개념 증명(proof of concept)”이라고 표현합니다.',
    ],
    caution: [
      '이 결과는 배양 세포 수준의 “개념 증명”이며, 실제 환자에게 효과가 있다는 뜻이 아닙니다.',
      '실험실 결과 → 동물 실험 → 임상시험 → 허가까지는 오랜 검증 과정이 필요합니다.',
      '이 사이트는 구체적인 약물 조합, 유전자 개입 절차, 실험 프로토콜을 제공하거나 생성하지 않습니다.',
    ],
    sourceIds: ['cg-report', 'cg-blog'],
  },
  modelVariants: [
    {
      id: 'cellgemma-e4b',
      name: 'CellGemma E4B',
      repoId: 'google/cellgemma-e4b',
      repoUrl: 'https://huggingface.co/google/cellgemma-e4b',
      precision: 'bfloat16 (모델 카드 예제 코드 기준)',
      fileFormat: 'safetensors + 데이터셋별 MLP 디코더 파일',
      parameters: { label: '파라미터', value: '전체 약 8B / 유효 약 4.5B', status: 'official', sourceIds: ['cg-hf'] },
      modalities: ['텍스트 형식으로 표현된 단일세포 데이터'],
      downloadSize: { label: '약 15.5GB (가중치 파일 3개 합계 15,461,140,028바이트)', gb: 15.5, status: 'official', note: '공식 저장소 파일 목록(Hugging Face API)에서 확인. 예제 데이터·토크나이저 약 0.14GB 별도' },
      inferenceMemory: { label: 'GPU 메모리 약 18GB (bfloat16)', gb: 18, status: 'official', note: '공식 Gemma 문서 “Predict perturbations”. 16GB GPU는 4비트 로드 가능하나 정확도 미검증(공식 문서)' },
      recommendedRam: { label: '공식 수치 미확인', status: 'unverified' },
      recommendedVram: { label: 'GPU 메모리 약 18GB 이상 (bf16 기준)', gb: 18, status: 'official', note: '공식 Gemma 문서 기준. 4비트(16GB급)는 데모용' },
      runtimes: ['Hugging Face Transformers (Python)'],
      gated: false,
      notes: ['접근 승인(gated)이 필요 없는 공개 저장소입니다(Hugging Face API로 확인). 로그인 없이 내려받을 수 있습니다.'],
    },
  ],
  supportedModalities: [
    { label: '입력', value: '텍스트(단일세포 데이터를 특화 토큰으로 표현)', status: 'official', sourceIds: ['cg-hf'] },
    { label: '출력', value: '순위가 매겨진 차등 발현 유전자 목록 → MLP 디코더를 통해 발현값/log-fold change', status: 'official', sourceIds: ['cg-hf'] },
  ],
  license: {
    name: 'Apache License 2.0',
    category: 'open-source-license',
    url: 'https://www.apache.org/licenses/LICENSE-2.0',
    commercialUse: 'Apache 2.0은 상업적 이용을 허용합니다. 단, 학습 데이터나 함께 쓰는 데이터셋의 조건은 별도로 확인하세요.',
    redistribution: '라이선스 사본과 저작권 고지를 유지하고, 수정한 파일에는 변경 사실을 표시해야 합니다.',
    status: 'secondary',
  },
  officialSources: [
    { id: 'cg-deepmind', title: 'CellGemma 모델 소개', url: 'https://deepmind.google/models/gemma/cellgemma/', publisher: 'Google DeepMind', kind: 'announcement', lastCheckedAt: LAST_CHECKED, accessNote: PENDING_DIRECT },
    { id: 'cg-blog', title: 'CellGemma 공식 발표 (Google Blog)', url: 'https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/', publisher: 'Google', kind: 'announcement', lastCheckedAt: LAST_CHECKED, accessNote: PENDING_DIRECT },
    { id: 'cg-hf', title: 'google/cellgemma-e4b 모델 카드', url: 'https://huggingface.co/google/cellgemma-e4b', publisher: 'Google (Hugging Face)', kind: 'model-card', lastCheckedAt: LAST_CHECKED, accessNote: '모델 카드 원문(README)을 직접 내려받아 확인 — 아키텍처, 입력·출력 형식, 예제 코드, 권장 설정, 비대화형 명시, 임상 사용 금지' },
    { id: 'cg-docs', title: 'Predict cellular perturbations with CellGemma (Gemma 공식 문서)', url: 'https://gemma.ai/models/cellgemma/inference/', publisher: 'Google DeepMind', kind: 'guide', lastCheckedAt: LAST_CHECKED, accessNote: '원문 직접 확인 (GPU 메모리 약 18GB, 4비트 옵션, 공식 Space·Colab 링크)' },
    { id: 'cg-space', title: 'CellGemma 공식 데모 (Hugging Face Space: google/cellgemma)', url: 'https://huggingface.co/spaces/google/cellgemma', publisher: 'Google (Hugging Face)', kind: 'repository', lastCheckedAt: LAST_CHECKED, accessNote: 'Hugging Face API로 실행 상태(RUNNING, ZeroGPU) 확인' },
    { id: 'cg-report', title: '기술 보고서: Predicting Transcriptional Responses to Diverse Perturbations with CellGemma (PDF)', url: 'https://storage.googleapis.com/deepmind-media/gemma/cellgemma-report.pdf', publisher: 'Google DeepMind · University of Pennsylvania 외', kind: 'paper', lastCheckedAt: LAST_CHECKED, accessNote: '원문 PDF를 직접 내려받아 확인 (2026-12-01 표기, 동료 심사 전 기술 보고서)' },
    { id: 'cg-news-marktechpost', title: 'MarkTechPost 보도 (2차 자료)', url: 'https://www.marktechpost.com/2026/12/01/google-deepmind-cellgemma-open-model-cell-response/', publisher: 'MarkTechPost', kind: 'announcement', lastCheckedAt: LAST_CHECKED, accessNote: '2차 자료 — 공식 자료가 아닙니다' },
    { id: 'cg-news-cbirt', title: 'CBIRT 해설 기사 (2차 자료)', url: 'https://cbirt.net/cellgemma-deepmind-cell-response-model/', publisher: 'CBIRT', kind: 'announcement', lastCheckedAt: LAST_CHECKED, accessNote: '2차 자료 — 공식 자료가 아닙니다' },
  ],
  downloadOptions: [
    {
      id: 'cellgemma-hf-page',
      variantId: 'cellgemma-e4b',
      method: 'repository',
      platforms: ['windows', 'macos', 'linux'],
      title: 'Hugging Face 공식 저장소에서 확인하기',
      description: '모델 카드, 파일 목록과 크기, 라이선스, 공식 예제 코드를 먼저 읽어 보세요. 버튼은 파일을 바로 내려받지 않고 공식 페이지를 엽니다.',
      action: { kind: 'open-official-page', label: '공식 모델 페이지로 이동 (Hugging Face)', url: 'https://huggingface.co/google/cellgemma-e4b' },
      requiresAuth: false,
      steps: [],
    },
    {
      id: 'cellgemma-cli',
      variantId: 'cellgemma-e4b',
      method: 'cli',
      platforms: ['windows', 'macos', 'linux'],
      title: 'Hugging Face CLI로 내려받기',
      description: 'Python 환경에서 공식 hf 명령어로 저장소 파일을 내려받습니다. 실제 파일 크기는 저장소 Files 탭에서 먼저 확인하세요.',
      action: { kind: 'open-guide', label: '설치 명령어 보기', url: '/download?model=cellgemma-e4b&method=cli' },
      requiresAuth: false,
      steps: [
        {
          id: 'cg-venv',
          title: 'Python 가상환경 만들기',
          where: '터미널(macOS/Linux) 또는 PowerShell(Windows)에서, 실습용 폴더로 이동한 뒤 입력',
          purpose: '이 실습 전용의 깨끗한 Python 공간을 만들어 다른 프로그램과 충돌하지 않게 합니다.',
          prerequisites: ['Python 3 설치 (python.org 공식 설치 파일)', '디스크 여유 공간 확인'],
          commands: [
            { shell: 'bash', code: 'python3 -m venv .venv\nsource .venv/bin/activate' },
            { shell: 'powershell', code: 'py -m venv .venv\n.\\.venv\\Scripts\\Activate.ps1' },
          ],
          expectedOutput: '프롬프트 앞에 (.venv) 가 표시됩니다.',
          troubleshooting: [
            { problem: 'Windows에서 “스크립트를 실행할 수 없습니다(Activate.ps1)” 오류', solution: '보안 정책을 바꾸지 말고, 활성화 없이 가상환경의 Python을 직접 사용하세요: .\\.venv\\Scripts\\python.exe -m pip ... 형태로 실행하면 됩니다.' },
            { problem: 'python3 / py 명령을 찾을 수 없음', solution: 'python.org에서 Python을 설치하고, Windows 설치 시 “Add python.exe to PATH”를 체크한 뒤 터미널을 다시 여세요.' },
          ],
          status: 'official',
        },
        {
          id: 'cg-pip',
          title: '필요한 Python 패키지 설치',
          where: '가상환경이 활성화된 같은 터미널',
          purpose: '모델을 불러오는 Transformers, 계산 엔진 PyTorch, 파일 다운로드 도구 huggingface_hub 등을 설치합니다.',
          prerequisites: ['가상환경 활성화', 'NVIDIA GPU 사용 시 PyTorch 공식 사이트에서 CUDA 버전에 맞는 설치 명령 확인'],
          commands: [{ shell: 'any', code: 'pip install -U transformers torch safetensors huggingface_hub accelerate' }],
          expectedOutput: 'Successfully installed ... 메시지',
          troubleshooting: [
            { problem: '정확한 버전을 모르겠음', solution: 'Gemma 4 기반 모델은 최신 Transformers가 필요할 수 있습니다. 모델 카드에 적힌 버전 요구사항을 우선하세요. (이 사이트는 버전 번호를 확인하지 못했습니다.)' },
            { problem: 'torch 설치가 매우 오래 걸리거나 실패', solution: 'pytorch.org의 “Get Started”에서 운영체제·CUDA에 맞는 명령을 복사해 따로 설치하세요.' },
          ],
          status: 'secondary',
        },
        {
          id: 'cg-download',
          title: '공식 저장소 파일 내려받기',
          where: '같은 터미널',
          purpose: 'google/cellgemma-e4b 저장소의 파일을 지정한 폴더로 내려받습니다. 수 GB 이상일 수 있으니 저장 공간을 먼저 확인하세요.',
          prerequisites: ['huggingface_hub 설치', '저장소 Files 탭에서 전체 크기 확인', '로그인이 필요하다고 안내되면 hf auth login 먼저 실행'],
          commands: [{ shell: 'any', code: 'hf download google/cellgemma-e4b --local-dir ./cellgemma-e4b' }],
          expectedOutput: '파일별 다운로드 진행 표시 후 저장된 폴더 경로가 출력됩니다.',
          troubleshooting: [
            { problem: '401/403 오류', solution: '저장소 페이지에서 접근 조건을 확인하고, hf auth login 으로 로그인하세요. 인증 절차를 우회하지 마세요.' },
            { problem: 'hf 명령을 찾을 수 없음', solution: 'pip install -U huggingface_hub 를 다시 실행하고 가상환경이 활성화되어 있는지 확인하세요.' },
          ],
          status: 'official',
          sourceIds: ['cg-hf'],
        },
        {
          id: 'cg-python',
          title: '공식 예제 코드로 모델 불러오기',
          where: 'Python 파일(예: load_cellgemma.py) 또는 Jupyter 노트북',
          purpose: '모델과 토크나이저를 메모리에 올리는 첫 단계입니다. 입력 데이터 형식과 디코더 사용법은 공식 모델 카드 코드를 그대로 따르세요.',
          prerequisites: ['패키지 설치 완료', '충분한 GPU 메모리 또는 Colab GPU'],
          commands: [
            {
              shell: 'python',
              code:
                'import torch\nfrom transformers import AutoModelForCausalLM, AutoTokenizer\n\nMODEL_ID = "google/cellgemma-e4b"\ntokenizer = AutoTokenizer.from_pretrained(MODEL_ID)\nmodel = AutoModelForCausalLM.from_pretrained(\n    MODEL_ID, device_map="auto", torch_dtype=torch.bfloat16\n)\n# 이후 단계(세포 데이터 → 입력 형식 변환, MLP 디코더 적용)는\n# 공식 모델 카드의 예제 코드를 그대로 사용하세요.',
            },
          ],
          expectedOutput: '오류 없이 모델 로딩이 끝납니다. (메모리가 부족하면 CUDA out of memory 오류)',
          troubleshooting: [
            { problem: 'CUDA out of memory', solution: 'GPU 메모리가 부족합니다. 공식 Colab 등 클라우드 GPU 환경을 이용하세요.' },
            { problem: '모델 구조를 인식하지 못함', solution: 'transformers 를 최신 버전으로 올리고 모델 카드의 요구 버전을 확인하세요.' },
          ],
          status: 'official',
          sourceIds: ['cg-hf'],
        },
      ],
    },
    {
      id: 'cellgemma-colab',
      variantId: 'cellgemma-e4b',
      method: 'colab',
      platforms: ['colab'],
      title: '공식 Colab 노트북으로 실행',
      description:
        '공식 Gemma 문서가 연결한 CellGemma 추론 Colab 노트북입니다. 설치 없이 Google의 GPU에서 모델 카드 예제를 그대로 실행할 수 있습니다(Google 계정 필요, 무료 GPU는 할당 제한). 설치 없이 결과만 보고 싶다면 “내 AI 연결” 페이지의 공식 온라인 데모를 이용하세요.',
      action: { kind: 'open-official-page', label: '공식 Colab 노트북으로 이동', url: 'https://colab.research.google.com/github/google-gemma/docs/blob/main/docs/notebooks/cellgemma-inference.ipynb' },
      requiresAuth: true,
      steps: [],
    },
  ],
  supportedRuntimes: [
    { name: 'Hugging Face Transformers (Python)', status: 'supported', detail: '공식 모델 카드의 예제 코드가 AutoModelForCausalLM / AutoTokenizer 를 사용합니다.', sourceIds: ['cg-hf'] },
    { name: 'Google Colab', status: 'supported', detail: '공식 Gemma 문서가 cellgemma-inference.ipynb 노트북을 연결합니다.', sourceIds: ['cg-docs'] },
    { name: 'Hugging Face Space (공식 온라인 데모)', status: 'supported', detail: 'google/cellgemma Space — 브라우저에서 약물·유전자 녹다운 예측 체험. 이 사이트의 “내 AI 연결” 페이지에서 바로 열 수 있습니다.', sourceIds: ['cg-docs', 'cg-space'] },
    { name: '이 사이트의 로컬 브리지', status: 'supported', detail: '공식 모델 카드 예제 코드를 그대로 사용하는 작은 로컬 서버(127.0.0.1 전용)로, 공식 예제 예측을 사이트 화면에서 실행합니다. 실제 하드웨어에서는 테스트하지 못했습니다.', sourceIds: ['cg-hf'] },
    { name: 'Google AI Studio', status: 'not-confirmed', detail: '체험 경로가 있다는 보도가 있으나 직접 확인하지 못했습니다.' },
    { name: 'Ollama / LM Studio', status: 'not-confirmed', detail: '공식 모델 카드·문서에 실행법이 없어 제공하지 않습니다. CellGemma는 유전자 토큰 확장·전용 프롬프트·2단계 디코더가 필요해 일반 채팅 앱과 맞지 않습니다. 커뮤니티 변환본(GGUF 등)은 공식 배포물이 아닙니다.' },
    { name: '채팅 UI', status: 'not-applicable', detail: '비대화형 모델이므로 채팅 방식으로 사용하지 않습니다.' },
  ],
  hardwareRequirements: {
    summary: '공식 문서 기준 bfloat16 실행에 GPU 메모리 약 18GB가 필요합니다. 16GB GPU는 4비트 로드가 가능하지만 정확도는 공식적으로 검증되지 않았습니다. 입문자는 공식 온라인 데모나 Colab을 먼저 권장합니다.',
    status: 'official',
    details: [
      '모델 카드 예제는 bfloat16 + device_map="auto"로 GPU 사용을 전제로 합니다.',
      '다운로드: 가중치 약 15.5GB + 예제 데이터·토크나이저 약 0.14GB (공식 저장소 파일 목록).',
      'GPU 없이 CPU로 실행하거나 Mac에서 실행하는 방법은 공식 문서에서 확인하지 못했습니다(매우 느릴 수 있음).',
    ],
  },
  educationalUseCases: [
    {
      discipline: '생명과학',
      title: '세포 반응과 유전자 발현 개념 학습',
      objectives: ['유전자 발현과 세포 상태의 의미를 설명할 수 있다', '개입 전후 발현 변화를 그래프로 읽을 수 있다'],
      method: ['도입: 같은 DNA, 다른 세포 — 발현의 의미 설명(10분)', '활동: 사이트의 가상 발현 그래프 읽기(20분)', '정리: 예측과 관측의 차이 토의(15분)'],
      discussion: ['같은 개입이 세포 종류마다 다르게 작용하는 이유는 무엇일까?', 'AI 예측이 맞았다고 판단하려면 무엇이 필요할까?'],
      assessment: ['그래프 해석 짧은 글(정확성·근거)', '토의 참여 체크리스트'],
    },
    {
      discipline: '약학',
      title: 'AI 기반 신약 연구 과정 이해',
      objectives: ['신약 개발 단계에서 AI가 개입하는 지점을 설명할 수 있다', '후보 탐색과 실험 검증의 역할을 구분할 수 있다'],
      method: ['공식 발표·기술 보고서의 요약 읽기', '신약 개발 단계 흐름도 그리기', '조별로 “AI가 줄여주는 것 / 줄여줄 수 없는 것” 정리'],
      discussion: ['가상 스크리닝은 실험을 대체하는가, 우선순위를 정하는가?', '실험실 결과가 환자 효과로 이어지지 않는 이유는?'],
      assessment: ['흐름도 루브릭(단계의 정확성, 검증 단계 포함 여부)', '1쪽 성찰문'],
    },
    {
      discipline: '생명공학',
      title: 'AI 예측과 실험 검증의 차이 토론',
      objectives: ['예측, 가설, 검증의 관계를 설명할 수 있다', '재현성의 중요성을 이해한다'],
      method: ['가상 예측표와 가상 관측표 비교', '오차가 생기는 원인 브레인스토밍', '찬반 토론'],
      discussion: ['예측이 90% 맞으면 실험을 생략해도 될까?', '음성 결과(효과 없음)도 가치가 있는가?'],
      assessment: ['토론 논증 평가(주장-근거-반론)', '오차 원인 분석 보고서'],
    },
    {
      discipline: '데이터과학',
      title: '생물학적 데이터 표현과 모델 평가',
      objectives: ['고차원 발현 데이터를 토큰 순서로 표현하는 아이디어를 이해한다', '평균 기준선(baseline) 대비 평가의 의미를 안다'],
      method: ['수치 벡터 → 순위 목록 변환 실습(가상 데이터, 스프레드시트)', '기준선 대비 성능 개념 설명', '평가 지표 토의'],
      discussion: ['왜 “평균 반응”과 비교해야 공정한 평가일까?', '학습 데이터에 없는 세포 유형에서도 성능이 유지될까?'],
      assessment: ['변환 실습 결과물', '평가 설계 미니 제안서'],
    },
    {
      discipline: '과학철학',
      title: '예측, 가설, 실험, 증거의 관계',
      objectives: ['AI 예측의 인식론적 지위를 논할 수 있다', '설명과 예측의 차이를 구분한다'],
      method: ['사례(공식 발표) 읽기', '“AI가 맞힌 예측은 지식인가?” 소크라테스식 문답', '짧은 논증 에세이'],
      discussion: ['이유를 설명하지 못하는 정확한 예측은 과학적 지식인가?', 'AI 예측에 기반한 발견의 공로는 누구에게 있는가?'],
      assessment: ['논증 에세이 루브릭(명료성, 반론 고려, 사례 활용)'],
    },
  ],
  limitations: [
    '예측은 가설이며 실험 검증 전에는 과학적 사실이 아닙니다.',
    '학습 데이터에 충분히 없는 세포 유형·개입에서는 성능이 낮을 수 있습니다.',
    '보고된 성능은 동료 심사를 거치지 않은 기술 보고서 기준입니다.',
    '실험실 세포주 결과는 실제 환자 치료 효과와 다릅니다.',
    '일반 대화형 챗봇이 아니며, 질문에 답하거나 실험을 설계하는 용도가 아닙니다.',
    '위험한 생물학적 개입을 설계하거나 최적화하는 데 사용해서는 안 됩니다.',
  ],
  verificationStatus: {
    overall: 'official',
    summary: '공식 기술 보고서 PDF 원문을 직접 확인해 공개일·학습 규모·토큰화·라이선스(Apache 2.0)·연구 사례를 대조했고, 모델 구조·사용 코드·권장 설정은 Hugging Face 공식 모델 카드 원문으로, 하드웨어·Colab·Space는 Gemma 공식 문서 원문으로, 파일 크기는 공식 저장소 파일 목록으로 확인했습니다(2026-12-08). DeepMind 소개 페이지와 Google 블로그 원문은 직접 열람하지 못했습니다.',
    unverifiedItems: [
      '필요한 Python 패키지의 정확한 버전 (공식 예제는 버전 고정 없이 -U 설치)',
      'Google AI Studio 체험 경로',
      'CPU·Mac 환경 실행 가능 여부와 속도',
      '이 사이트 로컬 브리지의 실제 하드웨어 실행 (개발 환경에 GPU 없음)',
    ],
  },
  lastVerifiedAt: LAST_CHECKED,
  seo: {
    title: 'CellGemma(셀젬마) — 세포 반응을 예측하는 공개 AI 모델 해설',
    description: 'Google DeepMind CellGemma의 작동 원리, 공식 다운로드 경로, 생명과학·약학·과학철학 수업 활용법을 입문자 눈높이로 정리했습니다.',
    keywords: ['CellGemma', '셀젬마', '생명과학 AI', '공개 AI 다운로드'],
  },
};

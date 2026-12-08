export interface Concept {
  id: string;
  term: string;
  english: string;
  group: '기초' | '공개 방식' | '하드웨어' | '모델 구조' | '파일과 도구' | '활용 방식';
  /** 쉬운 설명 (Markdown) */
  body: string;
  analogy?: string;
}

export const concepts: Concept[] = [
  { id: 'model', term: '인공지능 모델', english: 'AI Model', group: '기초', body: '많은 데이터에서 패턴을 학습한 결과물입니다. 입력을 받으면 학습한 패턴에 따라 출력을 계산합니다.', analogy: '수많은 요리를 맛본 뒤 익힌 “입맛”과 같습니다.' },
  { id: 'parameter', term: '파라미터', english: 'Parameter', group: '기초', body: '모델 내부의 숫자 하나하나입니다. 학습은 이 숫자들을 조금씩 조정하는 과정입니다. 파라미터가 많을수록 더 복잡한 패턴을 담을 수 있지만, 더 많은 메모리가 필요합니다.', analogy: '거대한 음향 믹서의 수십억 개 조절 손잡이' },
  { id: 'weights', term: '모델 가중치', english: 'Weights', group: '기초', body: '학습이 끝난 파라미터 값들을 저장한 파일입니다. “모델을 다운로드한다”는 말은 보통 이 가중치 파일을 받는다는 뜻입니다.' },
  { id: 'open-source', term: '오픈소스 AI', english: 'Open-source AI', group: '공개 방식', body: '가중치뿐 아니라 코드 등이 **OSI 승인 라이선스**(예: Apache 2.0, MIT)처럼 사용·수정·재배포의 자유를 보장하는 조건으로 공개된 AI입니다. 엄밀한 정의(학습 데이터·코드까지 공개해야 하는지)는 아직 논쟁 중입니다.' },
  { id: 'open-weights', term: '오픈 웨이트 AI', english: 'Open-weights AI', group: '공개 방식', body: '**가중치 파일은 내려받을 수 있지만**, 회사가 정한 별도 이용약관을 따르는 AI입니다. 사용 목적 제한, 재배포 조건, 금지 용도 등이 있을 수 있습니다. MedGemma 2(HAI-DEF 이용약관)가 이 경우에 가깝습니다.' },
  { id: 'service-vs-open', term: '서비스형 AI와 공개 모델', english: 'AI service vs. open model', group: '공개 방식', body: '서비스형 AI는 회사 서버에서 실행되어 웹·앱·API로만 쓸 수 있습니다. 공개 모델은 가중치를 받아 직접 실행할 수 있습니다.' },
  { id: 'local', term: '로컬 AI', english: 'Local AI', group: '활용 방식', body: '내 컴퓨터나 기관 내부 서버에서 실행하는 AI입니다. 데이터가 외부로 나가지 않도록 구성할 수 있지만, 보안 관리는 스스로 해야 합니다.' },
  { id: 'cloud', term: '클라우드 AI', english: 'Cloud AI', group: '활용 방식', body: '인터넷 너머 데이터센터의 컴퓨터에서 실행하는 AI입니다. 강력한 하드웨어를 빌려 쓸 수 있지만 데이터가 외부로 이동합니다.' },
  { id: 'cpu-gpu', term: 'CPU와 GPU', english: 'CPU vs. GPU', group: '하드웨어', body: 'CPU는 복잡한 일을 순서대로 잘 처리하는 소수의 “전문가”, GPU는 단순한 계산을 동시에 처리하는 수천 명의 “작업자”입니다. AI 계산은 같은 형태의 곱셈을 엄청나게 반복하므로 GPU가 훨씬 빠릅니다.' },
  { id: 'ram-vram', term: 'RAM과 VRAM', english: 'RAM vs. VRAM', group: '하드웨어', body: 'RAM은 컴퓨터 전체의 작업 공간(시스템 메모리), VRAM은 그래픽카드(GPU)에 붙은 전용 메모리입니다. GPU로 모델을 돌리려면 모델이 VRAM에 들어가야 합니다. Apple Silicon Mac은 둘을 함께 쓰는 **통합 메모리** 구조입니다.' },
  { id: 'size', term: '4B, 26B의 의미', english: 'Model size', group: '모델 구조', body: 'B는 Billion(10억)입니다. 4B는 약 40억 개, 26B는 약 260억 개의 파라미터를 뜻합니다. 16비트(2바이트)로 저장하면 대략 **파라미터 수 × 2바이트**의 메모리가 가중치에만 필요합니다. 예: 26B × 2 ≈ 52GB.' },
  { id: 'e4b', term: 'E4B의 “E”', english: 'Effective parameters', group: '모델 구조', body: 'Gemma 계열의 E4B는 **유효(effective) 파라미터가 약 4B**라는 뜻입니다. 전체 파라미터는 더 많을 수 있습니다(예: CellGemma 모델 카드는 전체 약 8B, 유효 약 4.5B로 표기).' },
  { id: 'moe', term: 'MoE (전문가 혼합)', english: 'Mixture of Experts', group: '모델 구조', body: '여러 “전문가” 하위 네트워크 중 일부만 골라 계산하는 구조입니다. MedGemma 2 26B MoE는 토큰당 약 4B만 활성화되어 계산은 가볍지만, **전체 26B를 모두 메모리에 올려야 합니다.** 활성 파라미터 수와 메모리 요구량을 혼동하지 마세요.', analogy: '병원에 전문의 100명이 대기(메모리)하지만, 환자 한 명은 2~3명만 진료(계산)합니다.' },
  { id: 'quantization', term: '양자화', english: 'Quantization', group: '모델 구조', body: '숫자를 더 적은 비트로 저장해 모델을 작게 만드는 기술입니다. 16비트 → 4비트로 줄이면 메모리가 크게 줄지만 정확도가 조금 낮아질 수 있습니다.', analogy: '고해상도 사진을 적당한 화질로 압축하는 것' },
  { id: 'formats', term: 'GGUF · safetensors · litertlm', english: 'Model file formats', group: '파일과 도구', body: '- **safetensors**: Hugging Face 표준 가중치 형식. 주로 Python(Transformers)에서 사용\n- **GGUF**: llama.cpp 계열 실행 프로그램용 형식. 양자화 모델 배포에 흔히 사용\n- **.litertlm**: Google LiteRT-LM 런타임용 형식. 온디바이스(노트북·모바일) 실행용' },
  { id: 'huggingface', term: 'Hugging Face', english: 'Hugging Face Hub', group: '파일과 도구', body: 'AI 모델과 데이터셋을 공유하는 플랫폼입니다. 모델 카드(설명서), 파일, 라이선스, 접근 조건을 확인할 수 있습니다.' },
  { id: 'ollama', term: 'Ollama', english: 'Ollama', group: '파일과 도구', body: '로컬에서 언어 모델을 쉽게 내려받고 실행하게 해주는 프로그램입니다. 단, **이 사이트의 두 모델은 Ollama 공식 지원을 확인하지 못해** 실행법을 제공하지 않습니다.' },
  { id: 'litert', term: 'LiteRT-LM', english: 'LiteRT-LM', group: '파일과 도구', body: 'Google AI Edge의 온디바이스 언어 모델 실행 프로그램입니다. MedGemma 2 E4B 양자화 모델을 공식 지원하며, OpenAI 호환 로컬 서버 기능(litert-lm serve)도 있습니다.' },
  { id: 'colab', term: 'Google Colab', english: 'Google Colab', group: '파일과 도구', body: '웹 브라우저에서 Python 노트북을 실행하는 Google의 클라우드 서비스입니다. GPU를 빌려 쓸 수 있지만 무료 GPU는 할당 시간·종류가 제한되고, 유료 요금제가 있습니다.' },
  { id: 'finetune-rag', term: '파인튜닝과 RAG', english: 'Fine-tuning vs. RAG', group: '활용 방식', body: '- **파인튜닝**: 내 데이터로 모델의 가중치 자체를 추가 학습 → 모델이 바뀜\n- **RAG(검색 증강 생성)**: 모델은 그대로 두고, 질문할 때 관련 자료를 찾아 함께 넣어 줌 → 근거 제시에 유리', analogy: '파인튜닝은 전공 수업을 듣는 것, RAG는 시험에 참고서를 들고 들어가는 것' },
  { id: 'model-vs-runtime', term: 'AI 모델과 AI 실행 프로그램', english: 'Model vs. Runtime', group: '파일과 도구', body: '모델은 학습된 가중치(엔진), 실행 프로그램은 그 모델을 메모리에 올리고 계산을 수행하는 소프트웨어(자동차의 나머지 시스템)입니다. 같은 모델도 실행 프로그램에 따라 필요한 파일 형식이 다릅니다.' },
];

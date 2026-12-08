export interface LessonSegment {
  minutes: number;
  activity: string;
}

export interface MajorLesson {
  id: string;
  major: string;
  topic: string;
  relatedModel: 'cellgemma' | 'medgemma-2' | 'both';
  objectives: string[];
  recommendedTime: string;
  instructorPrep: string[];
  studentActivities: string[];
  discussionQuestions: string[];
  assignment: string;
  rubric: { criterion: string; description: string }[];
  cautions: string[];
  plan45: LessonSegment[];
  plan90: LessonSegment[];
}

export const majors: MajorLesson[] = [
  {
    id: 'life-science',
    major: '생명과학',
    topic: 'AI의 예측은 과학적 사실인가?',
    relatedModel: 'cellgemma',
    objectives: ['예측·가설·관측·검증의 차이를 설명할 수 있다', '가상의 예측-관측 데이터에서 오차를 계산하고 해석할 수 있다'],
    recommendedTime: '45분 또는 90분 (1~2차시)',
    instructorPrep: ['사이트의 AI 실습 연구실(모드 A) CellGemma 활동 미리 해보기', 'CellGemma 공식 발표 요약본 준비', '오차 계산용 스프레드시트(선택)'],
    studentActivities: ['가상의 예측 데이터와 관측 데이터를 비교하고 오차를 계산한다', '오차가 큰 항목의 원인을 가설로 제시한다', '“예측이 맞았다”는 판단 기준을 조별로 정한다'],
    discussionQuestions: ['AI가 맞힌 예측은 언제 과학적 사실이 되는가?', '예측이 틀린 경우에도 배울 점이 있는가?', '왜 같은 개입에도 세포마다 반응이 다를까?'],
    assignment: '가상 예측표 1개를 골라 “이 예측을 검증하기 위해 필요한 증거”를 1쪽으로 서술하기 (실험 프로토콜이 아니라 증거의 종류와 논리를 서술)',
    rubric: [
      { criterion: '개념 정확성', description: '예측·가설·검증의 차이를 정확히 사용함' },
      { criterion: '데이터 해석', description: '오차를 수치로 제시하고 의미를 설명함' },
      { criterion: '비판적 사고', description: 'AI 예측의 한계와 추가 증거 필요성을 논리적으로 제시함' },
    ],
    cautions: ['모든 데이터는 교육용 가상 데이터임을 명시하세요', '구체적인 실험 프로토콜이나 개입 설계를 과제로 내지 마세요'],
    plan45: [
      { minutes: 5, activity: '도입: “일기예보는 사실인가?” 질문으로 예측의 의미 환기' },
      { minutes: 10, activity: '개념: 유전자 발현, 개입, 예측과 검증 — CellGemma 흐름도 설명' },
      { minutes: 20, activity: '활동: 실습 연구실의 가상 예측·관측 그래프 비교, 오차 계산' },
      { minutes: 10, activity: '정리: 조별 “예측이 맞았다고 말할 기준” 발표' },
    ],
    plan90: [
      { minutes: 10, activity: '도입: 과학에서 예측의 역할 — 사례 질문' },
      { minutes: 20, activity: '개념 강의: 세포 상태, 유전자 발현, 개입, CellGemma 작동 흐름' },
      { minutes: 25, activity: '활동 1: 가상 데이터 오차 계산 및 그래프 해석' },
      { minutes: 20, activity: '활동 2: 공식 발표의 실험실 검증 사례 읽고 “실험실 결과 ≠ 환자 효과” 토론' },
      { minutes: 15, activity: '정리 및 과제 안내' },
    ],
  },
  {
    id: 'pharmacy',
    major: '약학',
    topic: 'AI는 신약 연구의 과정을 어떻게 변화시키는가?',
    relatedModel: 'cellgemma',
    objectives: ['신약 개발 단계를 순서대로 설명할 수 있다', 'AI 기반 후보 탐색과 실험 검증의 역할을 구분할 수 있다'],
    recommendedTime: '90분 권장',
    instructorPrep: ['CellGemma 공식 발표와 기술 보고서 요약 준비', '신약 개발 단계 흐름도 템플릿'],
    studentActivities: ['공개 논문(공식 기술 보고서)의 초록과 결론을 읽는다', 'AI 기반 후보 탐색과 실험 검증 단계를 표로 구분한다', '“AI가 줄여주는 것 / 줄여줄 수 없는 것”을 정리한다'],
    discussionQuestions: ['가상 스크리닝은 실험을 대체하는가, 우선순위를 정하는가?', '배양 세포 결과가 환자 치료로 이어지지 않는 이유는?', '동료 심사 전 결과를 어떻게 받아들여야 할까?'],
    assignment: '신약 개발 흐름도에 AI 개입 지점과 각 단계의 검증 방법을 표시한 1장 인포그래픽',
    rubric: [
      { criterion: '과정 이해', description: '탐색-전임상-임상-허가 단계를 정확히 배열함' },
      { criterion: '역할 구분', description: 'AI 예측과 실험 검증의 역할을 명확히 구분함' },
      { criterion: '출처 활용', description: '공식 자료를 인용하고 한계를 언급함' },
    ],
    cautions: ['특정 약물 조합이나 투여 방법을 다루지 마세요', '연구 결과를 치료 효과로 과장하지 않도록 지도하세요'],
    plan45: [
      { minutes: 5, activity: '도입: 신약 하나가 나오기까지의 시간과 비용' },
      { minutes: 15, activity: '개념: 신약 개발 단계와 AI 개입 지점' },
      { minutes: 15, activity: '활동: 공식 발표 요약 읽고 탐색/검증 구분표 작성' },
      { minutes: 10, activity: '토론 및 정리' },
    ],
    plan90: [
      { minutes: 10, activity: '도입: 신약 개발의 병목' },
      { minutes: 20, activity: '개념 강의: 후보 탐색, 전임상, 임상, 허가' },
      { minutes: 25, activity: '활동: 공개 기술 보고서 읽기 — 주장, 근거, 한계 표시' },
      { minutes: 20, activity: '조별 토론: AI가 줄여주는 것/못 줄이는 것' },
      { minutes: 15, activity: '발표 및 과제 안내' },
    ],
  },
  {
    id: 'medicine',
    major: '의학',
    topic: '의료 AI의 답변을 어떻게 검증할 것인가?',
    relatedModel: 'medgemma-2',
    objectives: ['AI 답변의 근거를 확인하는 체계적 절차를 적용할 수 있다', '의료 AI의 한계와 책임 문제를 설명할 수 있다'],
    recommendedTime: '45분 또는 90분',
    instructorPrep: ['교육용 가상 사례 준비(실제 환자 정보 사용 금지)', '실습 연구실 MedGemma 2 모드 A 활동 확인', '관련 진료지침 등 공개 근거 자료'],
    studentActivities: ['가상 사례에서 AI가 제시한 정보의 근거와 한계를 분석한다', '각 주장에 대해 “근거 있음 / 근거 없음 / 오류” 판정', '검증 체크리스트를 작성한다'],
    discussionQuestions: ['자신감 있게 말하는 AI 답변을 어떻게 의심할 수 있을까?', 'AI 사용 시 최종 책임은 누구에게 있나?', '어떤 상황에서 AI를 쓰지 말아야 하나?'],
    assignment: '가상 사례 1건에 대한 AI 답변 검증 보고서(주장별 근거, 출처, 판정)',
    rubric: [
      { criterion: '근거 대조', description: '각 주장에 대해 신뢰할 수 있는 공개 근거를 제시함' },
      { criterion: '오류 탐지', description: '사실 오류와 누락을 정확히 찾아냄' },
      { criterion: '윤리적 판단', description: '책임과 안전 문제를 고려함' },
    ],
    cautions: ['실제 환자 정보를 절대 입력하지 마세요', 'AI 출력은 진단이나 처방이 아님을 반복 고지하세요'],
    plan45: [
      { minutes: 5, activity: '도입: 그럴듯한 오답의 위험' },
      { minutes: 10, activity: '개념: 의료 AI의 한계와 검증 원칙' },
      { minutes: 20, activity: '활동: 실습 연구실 “AI 답변 근거 확인” 활동' },
      { minutes: 10, activity: '정리: 검증 체크리스트 공유' },
    ],
    plan90: [
      { minutes: 10, activity: '도입: 의료 AI 사례와 쟁점' },
      { minutes: 20, activity: '개념 강의: 환각, 근거 기반 답변, 사람 검토' },
      { minutes: 30, activity: '활동: 가상 사례 근거 대조(조별)' },
      { minutes: 20, activity: '토론: 책임과 사용 경계' },
      { minutes: 10, activity: '정리 및 과제 안내' },
    ],
  },
  {
    id: 'nursing',
    major: '간호학',
    topic: 'AI가 제공하는 정보에서 무엇이 누락되었는가?',
    relatedModel: 'medgemma-2',
    objectives: ['간호 기록에 필요한 핵심 정보를 점검할 수 있다', 'AI 요약에서 누락·오류를 찾아낼 수 있다'],
    recommendedTime: '45분',
    instructorPrep: ['가상의 의료 문서 준비(실습 연구실 예시 활용 가능)', '간호 기록 점검 체크리스트'],
    studentActivities: ['가상 의료 문서를 읽고 추가로 필요한 정보를 찾는다', 'AI 요약(가상)의 오류를 표시한다', '환자 안전 관점에서 우선순위를 정한다'],
    discussionQuestions: ['요약이 짧아질수록 무엇을 잃게 될까?', '환자 안전과 직결되는 누락은 무엇인가?', 'AI 요약을 기록에 그대로 붙여넣어도 될까?'],
    assignment: '가상 문서의 누락 정보 목록과 우선순위 근거 작성',
    rubric: [
      { criterion: '누락 탐지', description: '필수 정보의 누락을 정확히 찾음' },
      { criterion: '우선순위', description: '환자 안전 관점에서 타당한 우선순위를 제시함' },
      { criterion: '표현', description: '명확하고 전문적인 용어 사용' },
    ],
    cautions: ['실습 문서는 모두 가상임을 명시하세요', '실제 임상 기록을 수업 자료로 쓰지 마세요'],
    plan45: [
      { minutes: 5, activity: '도입: 인수인계에서 빠진 한 줄의 위험' },
      { minutes: 10, activity: '개념: AI 요약의 장점과 위험' },
      { minutes: 20, activity: '활동: 실습 연구실 “누락된 정보 찾기”' },
      { minutes: 10, activity: '정리: 조별 체크리스트 비교' },
    ],
    plan90: [
      { minutes: 10, activity: '도입 및 사례' },
      { minutes: 15, activity: '개념: 간호 기록 필수 요소' },
      { minutes: 30, activity: '활동: 가상 문서 분석과 누락 찾기' },
      { minutes: 20, activity: '토론: AI 요약 사용 지침 만들기' },
      { minutes: 15, activity: '발표 및 과제 안내' },
    ],
  },
  {
    id: 'computer-science',
    major: '컴퓨터공학',
    topic: '공개 AI를 활용한 교육용 시스템 설계',
    relatedModel: 'both',
    objectives: ['모델, 런타임, API, 프런트엔드의 관계를 설명할 수 있다', '안전한 로컬 AI 구조(loopback 바인딩, 비밀 관리)를 설계할 수 있다'],
    recommendedTime: '90분 권장',
    instructorPrep: ['LiteRT-LM 공식 문서 확인', '가능하면 교수자 PC에서 MedGemma 2 E4B 로컬 실행 시연 준비', '이 사이트의 로컬 연결(모드 C) 화면'],
    studentActivities: ['모델-런타임-API-프런트엔드 구성도를 그린다', 'OpenAI 호환 API 요청/응답 구조를 분석한다', '보안 위협(외부 노출, 토큰 유출, CORS)을 분석한다'],
    discussionQuestions: ['0.0.0.0 과 127.0.0.1 에 바인딩하는 것은 어떻게 다른가?', 'HTTPS 웹사이트가 localhost 에 접근할 때 왜 막힐 수 있을까?', '비대화형 모델(CellGemma)에 채팅 API를 씌우면 무엇이 문제일까?'],
    assignment: '교육용 로컬 AI 시스템 설계서(구성도, 데이터 흐름, 위협 분석, 대응)',
    rubric: [
      { criterion: '구조 이해', description: '구성 요소의 역할과 인터페이스를 정확히 기술함' },
      { criterion: '보안 설계', description: '외부 노출 방지, 비밀 관리, 입력 데이터 보호를 다룸' },
      { criterion: '모델 적합성', description: '모델 특성에 맞는 인터페이스를 선택함' },
    ],
    cautions: ['학생에게 방화벽·브라우저 보안 기능을 끄도록 안내하지 마세요', 'API 키·토큰을 저장소에 올리지 않도록 지도하세요'],
    plan45: [
      { minutes: 5, activity: '도입: 엔진(모델)과 자동차(런타임)의 비유' },
      { minutes: 15, activity: '개념: 모델-런타임-API-프런트엔드' },
      { minutes: 15, activity: '활동: 구성도 그리기' },
      { minutes: 10, activity: '정리: 보안 체크리스트' },
    ],
    plan90: [
      { minutes: 10, activity: '도입' },
      { minutes: 20, activity: '개념: 런타임, OpenAI 호환 API, 양자화 형식' },
      { minutes: 20, activity: '시연: litert-lm serve + 사이트 연결 상태 점검(가능한 경우)' },
      { minutes: 25, activity: '활동: 설계서 초안 작성(조별)' },
      { minutes: 15, activity: '리뷰 및 과제 안내' },
    ],
  },
  {
    id: 'data-science',
    major: '데이터과학',
    topic: 'AI 모델의 예측 성능 평가',
    relatedModel: 'cellgemma',
    objectives: ['오차, 정확도, 재현성, 편향의 개념을 구분할 수 있다', '기준선(baseline) 대비 평가의 필요성을 설명할 수 있다'],
    recommendedTime: '45분 또는 90분',
    instructorPrep: ['실습 연구실의 가상 데이터 확인', '스프레드시트 또는 Python 환경(선택)'],
    studentActivities: ['가상 데이터로 평균 절대 오차를 계산한다', '방향(증가/감소) 일치율을 계산한다', '평균 기준선과 비교한다'],
    discussionQuestions: ['정확도가 높아도 쓸모없는 모델이 있을까?', '재현성은 왜 중요한가?', '학습 데이터의 편향은 예측에 어떤 영향을 줄까?'],
    assignment: '가상 예측 데이터 평가 보고서(지표 정의, 계산, 해석, 한계)',
    rubric: [
      { criterion: '지표 정의', description: '지표를 정확히 정의함' },
      { criterion: '계산', description: '올바르게 계산하고 재현 가능하게 기술함' },
      { criterion: '해석', description: '수치의 의미와 한계를 해석함' },
    ],
    cautions: ['가상 데이터와 실제 모델 성능을 혼동하지 않도록 하세요'],
    plan45: [
      { minutes: 5, activity: '도입: “정확도 99%”의 함정' },
      { minutes: 10, activity: '개념: 오차, 정확도, 기준선' },
      { minutes: 20, activity: '활동: 가상 데이터 지표 계산' },
      { minutes: 10, activity: '정리' },
    ],
    plan90: [
      { minutes: 10, activity: '도입' },
      { minutes: 20, activity: '개념: 평가 지표, 기준선, 재현성, 편향' },
      { minutes: 30, activity: '활동: 지표 계산 및 시각화' },
      { minutes: 20, activity: '토론: 공식 기술 보고서의 평가 방식 읽기' },
      { minutes: 10, activity: '정리 및 과제' },
    ],
  },
  {
    id: 'business',
    major: '경영학',
    topic: '공개 AI가 만드는 새로운 비즈니스 생태계',
    relatedModel: 'both',
    objectives: ['서비스형 AI와 자체 운영 AI의 비용 구조를 비교할 수 있다', '라이선스·약관이 비즈니스에 주는 영향을 설명할 수 있다'],
    recommendedTime: '90분 권장',
    instructorPrep: ['Apache 2.0과 HAI-DEF 약관의 차이 정리', '비교 분석 템플릿'],
    studentActivities: ['서비스형 AI와 자체 운영 AI의 비용, 자율성, 유지관리 책임을 비교한다', '라이선스 조건이 사업 모델에 미치는 영향을 분석한다'],
    discussionQuestions: ['“무료 모델”은 정말 비용이 0일까?', '자체 운영 시 누가 책임을 지는가?', '약관이 다른 두 모델을 어떻게 다르게 활용할 수 있을까?'],
    assignment: '공개 AI 기반 교육 서비스의 사업 모델 캔버스 + 리스크 분석',
    rubric: [
      { criterion: '비용 분석', description: '하드웨어·인력·유지보수 비용을 포함함' },
      { criterion: '법적 검토', description: '라이선스·약관 조건을 반영함' },
      { criterion: '실현 가능성', description: '현실적인 가정과 근거' },
    ],
    cautions: ['이 사이트는 법률 자문을 제공하지 않습니다. 약관 원문 확인을 강조하세요'],
    plan45: [
      { minutes: 5, activity: '도입: 구독형 vs 소유형' },
      { minutes: 15, activity: '개념: 비용 구조, 라이선스' },
      { minutes: 15, activity: '활동: 비교표 작성' },
      { minutes: 10, activity: '정리' },
    ],
    plan90: [
      { minutes: 10, activity: '도입' },
      { minutes: 20, activity: '개념: 오픈소스·오픈 웨이트·약관' },
      { minutes: 30, activity: '활동: 사업 모델 캔버스' },
      { minutes: 20, activity: '발표 및 피드백' },
      { minutes: 10, activity: '과제 안내' },
    ],
  },
  {
    id: 'education-philosophy',
    major: '교육학 및 철학',
    topic: 'AI 시대에 인간의 판단은 왜 중요한가?',
    relatedModel: 'both',
    objectives: ['AI 예측과 인간 판단의 차이를 논증할 수 있다', '책임·윤리 개념을 AI 사례에 적용할 수 있다'],
    recommendedTime: '45분 또는 90분',
    instructorPrep: ['두 모델의 한계 목록 준비', '소크라테스식 질문 목록'],
    studentActivities: ['AI의 예측과 인간의 판단, 책임, 윤리의 관계를 토론한다', '“AI에 사고를 맡기지 않고 사고를 확장하는” 사례를 만든다'],
    discussionQuestions: ['정확한 예측이 있다면 판단은 필요 없는가?', '설명할 수 없는 정확성을 신뢰해도 되는가?', '교육에서 AI를 쓸 때 교수자의 역할은 무엇인가?'],
    assignment: '“AI로 사고를 확장한 경험” 성찰 에세이(AI 사용 내역 공개 포함)',
    rubric: [
      { criterion: '논증', description: '주장-근거-반론-재반론 구조' },
      { criterion: '개념 활용', description: '판단, 책임, 지식 개념을 정확히 사용' },
      { criterion: '성찰', description: '자신의 사고 과정을 드러냄' },
    ],
    cautions: ['AI 사용 사실을 투명하게 공개하도록 지도하세요'],
    plan45: [
      { minutes: 5, activity: '도입: 등대의 비유 — 방향을 정하는 것은 누구인가' },
      { minutes: 10, activity: '사례: 두 모델의 한계' },
      { minutes: 20, activity: '소크라테스식 토론' },
      { minutes: 10, activity: '정리: 한 문장 성찰' },
    ],
    plan90: [
      { minutes: 10, activity: '도입' },
      { minutes: 20, activity: '강의: 예측, 판단, 책임' },
      { minutes: 30, activity: '토론: 사례 기반 찬반' },
      { minutes: 20, activity: '글쓰기: 짧은 논증' },
      { minutes: 10, activity: '공유 및 과제 안내' },
    ],
  },
];

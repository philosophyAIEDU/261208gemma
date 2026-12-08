/**
 * 입문자용 "처음 시작하기" 명령어 생성기.
 * 원칙
 * - 단계마다 복사 1번으로 끝나도록 명령을 묶습니다.
 * - 가상환경 "활성화"를 쓰지 않고 가상환경 안의 프로그램을 직접 호출합니다
 *   (Windows 실행 정책 오류를 피하면서 보안 설정은 바꾸지 않음).
 * - 각 블록은 작업 폴더로 이동하는 명령으로 시작하므로, 터미널을 새로 열어도 그대로 동작합니다.
 * - 대화형 입력(hf auth login)은 다른 명령과 섞지 않습니다. 붙여넣은 다음 줄이 토큰 입력으로 빨려 들어가는 사고를 막기 위함입니다.
 */

export type EasyOS = 'windows' | 'mac' | 'linux';

export const LAB_FOLDER = 'medgemma-lab';
export const LITERT_REPO = 'litert-community/medgemma-2-e4b-it-litert-lm';
export const LITERT_FILE = 'medgemma-2-e4b-it.litertlm';
export const DEFAULT_QUESTION = 'Explain the limitations of medical AI for educational purposes.';

const isWin = (os: EasyOS) => os === 'windows';

export function cdCommand(os: EasyOS) {
  return isWin(os) ? `Set-Location "$HOME\\${LAB_FOLDER}"` : `cd ~/${LAB_FOLDER}`;
}

function bin(os: EasyOS, name: string) {
  return isWin(os) ? `.\\.venv\\Scripts\\${name}.exe` : `./.venv/bin/${name}`;
}

export function pythonCheckCommand(os: EasyOS) {
  return isWin(os) ? 'py --version' : 'python3 --version';
}

export function pythonInstallHint(os: EasyOS) {
  if (os === 'windows') return 'python.org → Downloads → Windows 설치 파일 실행. 첫 화면 아래쪽 “Add python.exe to PATH”를 반드시 체크하세요.';
  if (os === 'mac') return 'python.org → Downloads → macOS 설치 파일(.pkg)을 내려받아 실행하세요.';
  return '배포판 패키지 관리자로 설치하세요. 예: Ubuntu는 sudo apt install python3 python3-venv';
}

export function installCommand(os: EasyOS) {
  if (isWin(os)) {
    return [
      `New-Item -ItemType Directory -Force -Path "$HOME\\${LAB_FOLDER}" | Out-Null`,
      cdCommand(os),
      'py -m venv .venv',
      `${bin(os, 'python')} -m pip install -U pip huggingface_hub litert-lm`,
      `${bin(os, 'python')} -m pip show litert-lm`,
    ].join('\n');
  }
  return [
    `mkdir -p ~/${LAB_FOLDER}`,
    cdCommand(os),
    'python3 -m venv .venv',
    `${bin(os, 'python')} -m pip install -U pip huggingface_hub litert-lm`,
    `${bin(os, 'python')} -m pip show litert-lm`,
  ].join('\n');
}

export function loginCommand(os: EasyOS) {
  return `${cdCommand(os)}\n${bin(os, 'hf')} auth login`;
}

/** 질문 문장에서 셸이 특별하게 해석하는 문자를 제거해, 복사한 명령이 안전하게 한 덩어리로 전달되게 합니다. */
export function sanitizeQuestion(q: string): string {
  return q.replace(/["`$\\]/g, '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 500);
}

export function runCommand(os: EasyOS, backend: 'gpu' | 'cpu', question: string) {
  const q = sanitizeQuestion(question) || DEFAULT_QUESTION;
  const cmd = `${bin(os, 'litert-lm')} run --from-huggingface-repo=${LITERT_REPO} ${LITERT_FILE} --backend=${backend} --prompt="${q}"`;
  return `${cdCommand(os)}\n${cmd}`;
}

export function serveCommand(os: EasyOS) {
  return `${cdCommand(os)}\n${bin(os, 'litert-lm')} serve --host 127.0.0.1 --port 9379`;
}

export function removeCommand(os: EasyOS) {
  return isWin(os) ? `Remove-Item -Recurse -Force "$HOME\\${LAB_FOLDER}"` : `rm -rf ~/${LAB_FOLDER}`;
}

export interface TerminalHowTo {
  /** 이름: PowerShell / 터미널 */
  name: string;
  /** 가장 쉬운 방법 — 순서대로 */
  steps: string[];
  /** 위 방법이 안 될 때 */
  alternatives: string[];
  /** 제대로 열렸는지 확인하는 법 */
  check: string;
  paste: string;
  notes: string[];
}

export const terminalHowTo: Record<EasyOS, TerminalHowTo> = {
  windows: {
    name: 'PowerShell',
    steps: [
      '키보드 왼쪽 아래의 Windows 키(⊞ 창문 모양)를 한 번 누릅니다. 화면 아래 시작 메뉴가 열립니다.',
      '그대로 키보드로 powershell 이라고 입력합니다. (검색창을 따로 클릭하지 않아도 입력됩니다)',
      '검색 결과 맨 위에 파란 아이콘의 “Windows PowerShell”이 보이면 Enter를 누르거나 클릭합니다.',
      '파란색(또는 검은색) 창이 열리면 성공입니다. 이 창을 “터미널”이라고 부르며, 실습이 끝날 때까지 닫지 마세요.',
    ],
    alternatives: [
      'Windows 11: 시작 버튼(⊞)을 마우스 오른쪽 클릭 → “터미널”을 누릅니다. 이 창도 기본이 PowerShell입니다.',
      'Windows 10: 시작 버튼(⊞)을 마우스 오른쪽 클릭 → “Windows PowerShell”을 누릅니다.',
      '단축키: Windows 키 + R → 작은 “실행” 창에 powershell 입력 → Enter.',
    ],
    check: '창 안의 줄 맨 앞이 “PS C:\\Users\\(내 이름)>” 처럼 PS 로 시작하면 PowerShell이 맞습니다. PS 없이 “C:\\Users\\…>”만 보이면 명령 프롬프트(cmd)이니 창을 닫고 위 방법으로 PowerShell을 다시 여세요.',
    paste: '명령을 복사한 뒤 PowerShell 창 안을 마우스 오른쪽 클릭(또는 Ctrl + V)하면 붙여넣어집니다. 그다음 Enter. 여러 줄도 한 번에 붙여넣으면 됩니다.',
    notes: [
      '“관리자 권한으로 실행”은 필요 없습니다. 일반 실행으로 여세요.',
      '“여러 줄을 붙여넣으시겠습니까?” 경고가 뜨면 “그래도 붙여넣기”를 누르세요(Windows 터미널의 안전 확인입니다).',
      '명령이 실행되는 동안에는 줄 맨 앞의 PS … > 가 다시 나타날 때까지 기다리세요. 다시 나타나면 다음 명령을 넣어도 됩니다.',
    ],
  },
  mac: {
    name: '터미널',
    steps: [
      'Command(⌘) 키를 누른 채 Space 바를 누릅니다. 화면 가운데 Spotlight 검색창이 열립니다.',
      '터미널 (또는 Terminal) 이라고 입력합니다.',
      '맨 위에 검은 화면 모양 아이콘의 “터미널”이 보이면 Enter.',
      '흰색 또는 검은색 창이 열리면 성공입니다. 실습이 끝날 때까지 닫지 마세요.',
    ],
    alternatives: ['Finder → 응용 프로그램 → 유틸리티 → 터미널을 더블클릭합니다.'],
    check: '줄 맨 끝에 % 또는 $ 기호가 보이면 명령을 입력할 준비가 된 것입니다.',
    paste: 'Command(⌘) + V 로 붙여넣고 Enter.',
    notes: ['명령 실행 중에는 줄 끝의 % 표시가 다시 나타날 때까지 기다리세요.'],
  },
  linux: {
    name: '터미널',
    steps: ['Ctrl + Alt + T 를 동시에 누릅니다.', '검은 창(터미널)이 열리면 성공입니다.'],
    alternatives: ['프로그램 목록(활동/메뉴)에서 “터미널” 또는 “Terminal”을 검색해 실행합니다.'],
    check: '줄 맨 끝에 $ 기호가 보이면 명령을 입력할 준비가 된 것입니다.',
    paste: 'Ctrl + Shift + V (또는 마우스 오른쪽 클릭 → 붙여넣기) 후 Enter.',
    notes: ['sudo(관리자 권한)는 이 안내에서 필요하지 않습니다.'],
  },
};

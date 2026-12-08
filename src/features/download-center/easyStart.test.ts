import { describe, expect, it } from 'vitest';
import { cellgemmaBridgeDownloadCommand, cellgemmaRunCommand, importCommand, installCommand, loginCommand, runCommand, safeOrigin, sanitizeQuestion, serveCommand } from './easyStart';

describe('easyStart 명령 생성', () => {
  it('Windows 는 가상환경을 활성화하지 않고 직접 호출한다 (실행 정책 변경 불필요)', () => {
    const c = installCommand('windows');
    expect(c).not.toMatch(/Activate\.ps1|ExecutionPolicy/);
    expect(c).toContain('.\\.venv\\Scripts\\python.exe -m pip install -U pip huggingface_hub litert-lm');
  });

  it('macOS/Linux 명령은 source 없이 동작한다', () => {
    expect(installCommand('mac')).toContain('./.venv/bin/python -m pip install');
    expect(installCommand('linux')).not.toContain('source');
  });

  it('로그인 블록에는 다른 명령이 뒤따르지 않는다 (토큰 입력 오염 방지)', () => {
    const lines = loginCommand('windows').split('\n');
    expect(lines.at(-1)).toContain('hf.exe auth login');
  });

  it('질문의 따옴표·$·백틱·백슬래시를 제거한다', () => {
    expect(sanitizeQuestion('Say "hi" $HOME `whoami` C:\\x')).toBe('Say hi HOME whoami C:x');
    expect(runCommand('mac', 'cpu', '')).toContain('--backend=cpu --prompt="Explain the limitations');
  });

  it('공식 저장소·파일명을 사용하고, 서버는 loopback 에만 바인딩한다', () => {
    expect(runCommand('windows', 'gpu', 'q')).toContain('--from-huggingface-repo=litert-community/medgemma-2-e4b-it-litert-lm medgemma-2-e4b-it.litertlm');
    expect(serveCommand('linux')).toContain('--host 127.0.0.1');
  });

  it('사이트 연결 명령: 등록 후 이 사이트 주소만 CORS 허용', () => {
    expect(importCommand('mac')).toContain('litert-lm import --from-huggingface-repo=litert-community/medgemma-2-e4b-it-litert-lm medgemma-2-e4b-it.litertlm medgemma-2-e4b');
    expect(serveCommand('windows', 'https://ai.example.org')).toContain('serve --host 127.0.0.1 --port 9379 --cors-origin https://ai.example.org');
    expect(serveCommand('mac', 'https://x.org; rm -rf ~')).not.toContain('cors-origin');
    expect(safeOrigin('http://127.0.0.1:5173')).toBe('http://127.0.0.1:5173');
    expect(safeOrigin('javascript:alert(1)')).toBeNull();
  });

  it('CellGemma 브리지 명령은 사이트 주소에서 파일을 받고 해당 주소만 허용', () => {
    expect(cellgemmaBridgeDownloadCommand('windows', 'https://ai.example.org')).toContain('Invoke-WebRequest -Uri "https://ai.example.org/tools/cellgemma_bridge.py" -OutFile cellgemma_bridge.py');
    expect(cellgemmaRunCommand('linux', 'https://ai.example.org', true)).toContain('./.venv/bin/python cellgemma_bridge.py --allow-origin https://ai.example.org --load-in-4bit');
  });
});

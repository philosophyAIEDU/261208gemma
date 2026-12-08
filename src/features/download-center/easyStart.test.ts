import { describe, expect, it } from 'vitest';
import { installCommand, loginCommand, runCommand, sanitizeQuestion, serveCommand } from './easyStart';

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
});

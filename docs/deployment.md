# GitHub · Netlify 배포 가이드

## GitHub

현재 작업 브랜치: `ccr-8f2962e5-hidbgs` (저장소 `philosophyaiedu/261208gemma`).

새 저장소에 올리는 경우:

```bash
git init
git add .
git commit -m "필로소피 오픈 AI 연구소 v1"
git branch -M main
git remote add origin https://github.com/<계정>/<저장소>.git
git push -u origin main
```

커밋 전 확인: `.env`, 모델 파일(`*.litertlm`, `*.gguf`, `*.safetensors`), 토큰이 포함되지 않았는지 `git status`로 확인하세요. `.gitignore`가 이를 차단합니다.

## Netlify

1. Netlify → **Add new site → Import an existing project** → GitHub 저장소 선택
2. 설정은 `netlify.toml`이 자동 적용됩니다.
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node 22
3. (권장) **Site settings → Environment variables**에 `SITE_URL`을 실제 도메인(예: `https://lab.example.com`, 끝 `/` 없이)으로 지정합니다. 지정하지 않으면 Netlify가 제공하는 `URL` 값을 사용해 canonical·sitemap을 만듭니다.
4. 배포 후 `https://<도메인>/sitemap.xml`을 Google Search Console·네이버 서치어드바이저에 제출합니다.

### 라우팅

모든 페이지가 빌드 때 `dist/<경로>/index.html`로 사전 렌더링되므로 SPA 리다이렉트가 필요 없습니다. 없는 경로는 Netlify가 `dist/404.html`을 404로 제공합니다. 새 모델을 추가하면 경로가 자동으로 사전 렌더링 목록에 포함됩니다.

### 보안 헤더

`netlify.toml`에 CSP, `X-Frame-Options`, `Referrer-Policy` 등을 설정했습니다. `connect-src`에는 모드 C를 위해 `http://127.0.0.1:*`, `http://localhost:*`만 추가로 허용합니다. 외부 CDN은 사용하지 않습니다(Pretendard 폰트는 npm 패키지로 자체 호스팅).

### 환경변수

v1은 API 키가 필요 없습니다. `.env.example` 참고. Hugging Face 토큰을 Netlify 환경변수에 넣지 마세요.

> 운영 중인 사이트에 배포하는 작업은 이 개발 과정에서 수행하지 않았습니다. 위 절차를 운영자가 직접 진행해 주세요.

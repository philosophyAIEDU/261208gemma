import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './styles/index.css';

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// 사전 렌더링된 HTML이 있으면 hydrate, 없으면(개발 서버) 새로 렌더링
if (container.hasChildNodes()) hydrateRoot(container, app);
else createRoot(container).render(app);

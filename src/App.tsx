import { Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { SettingsProvider } from '@/hooks/useSettings';
import HomePage from '@/pages/HomePage';
import LearnPage from '@/pages/LearnPage';
import ModelPage from '@/pages/ModelPage';
import ComparePage from '@/pages/ComparePage';
import DownloadPage from '@/pages/DownloadPage';
import LocalGuidePage from '@/pages/LocalGuidePage';
import HardwarePage from '@/pages/HardwarePage';
import LabPage from '@/pages/LabPage';
import EducationPage from '@/pages/EducationPage';
import EthicsPage from '@/pages/EthicsPage';
import FaqPage from '@/pages/FaqPage';
import AboutPage from '@/pages/AboutPage';
import NotFoundPage from '@/pages/NotFoundPage';
import EasyStartPage from '@/pages/EasyStartPage';
import MyAiPage from '@/pages/MyAiPage';

export default function App() {
  return (
    <SettingsProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="learn" element={<LearnPage />} />
          <Route path="models/:slug" element={<ModelPage />} />
          <Route path="compare" element={<ComparePage />} />
          <Route path="download" element={<DownloadPage />} />
          <Route path="start" element={<EasyStartPage />} />
          <Route path="my-ai" element={<MyAiPage />} />
          <Route path="guides/medgemma-2-local" element={<LocalGuidePage />} />
          <Route path="hardware" element={<HardwarePage />} />
          <Route path="lab" element={<LabPage />} />
          <Route path="education" element={<EducationPage />} />
          <Route path="ethics" element={<EthicsPage />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </SettingsProvider>
  );
}

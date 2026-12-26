import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Seo } from './components/Seo';
import { Hub } from './pages/Hub';
import { FarmCalc } from './pages/FarmCalc';
import { WhalePlanner } from './pages/WhalePlanner';
import { EfficiencyCalc } from './pages/EfficiencyCalc';
import { BurnPlanner } from './pages/BurnPlanner';
import { EventPass } from './pages/EventPass';
import { Ranking } from './pages/Ranking';
import { RoomOrganizer } from './pages/RoomOrganizer';
import { HamsterShowcase, HamsterDetail } from './pages/HamsterShowcase';
import { HamsterManager } from './pages/HamsterManager';
import {
  ToolPage,
  HomeIntro,
  StaticPage,
  GuidesIndex,
  GuidePage,
  NewsIndex,
  NewsPostPage,
  NotFound,
} from './pages/ContentPages';
import { langFromPath, setLang, Lang } from './components/i18n';

// Rotas de cada página, sem o prefixo de idioma.
const ROUTES: { path: string; element: React.ReactNode }[] = [
  { path: '/', element: <><Hub /><HomeIntro /></> },
  { path: '/farm', element: <ToolPage path="/farm"><FarmCalc /></ToolPage> },
  { path: '/whale', element: <ToolPage path="/whale"><WhalePlanner /></ToolPage> },
  { path: '/efficiency', element: <ToolPage path="/efficiency"><EfficiencyCalc /></ToolPage> },
  { path: '/burn', element: <ToolPage path="/burn"><BurnPlanner /></ToolPage> },
  { path: '/event', element: <EventPass /> },
  { path: '/ranking', element: <ToolPage path="/ranking"><Ranking /></ToolPage> },
  { path: '/organizer', element: <ToolPage path="/organizer"><RoomOrganizer /></ToolPage> },
  { path: '/room-organizer', element: <ToolPage path="/organizer"><RoomOrganizer /></ToolPage> },
  { path: '/hamsters', element: <HamsterShowcase /> },
  { path: '/hamsters/gerenciador', element: <ToolPage path="/hamsters/gerenciador"><HamsterManager /></ToolPage> },
  { path: '/hamsters/:slug', element: <HamsterDetail /> },
  { path: '/guias', element: <GuidesIndex /> },
  { path: '/guias/:slug', element: <GuidePage /> },
  { path: '/novidades', element: <NewsIndex /> },
  { path: '/novidades/:slug', element: <NewsPostPage /> },
  { path: '/sobre', element: <StaticPage path="/sobre" /> },
  { path: '/contato', element: <StaticPage path="/contato" /> },
  { path: '/privacidade', element: <StaticPage path="/privacidade" /> },
];

// Português na raiz, inglês em /en e espanhol em /es.
const PREFIXES = ['', '/en', '/es'];

const LocalizedApp: React.FC = () => {
  const { pathname } = useLocation();
  const lang = langFromPath(pathname) as Lang;
  // Define o idioma antes de desenhar qualquer página (os textos leem este valor).
  setLang(lang);
  return (
    <>
      <Seo />
      <Layout>
        {/* key: ao trocar de idioma, as páginas são montadas de novo já no idioma novo. */}
        <Routes key={lang}>
          {PREFIXES.flatMap((prefix) =>
            ROUTES.map((r) => (
              <Route key={prefix + r.path} path={r.path === '/' ? prefix || '/' : prefix + r.path} element={r.element} />
            ))
          )}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <LocalizedApp />
    </Router>
  );
};

export default App;

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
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
import { HamsterManager } from './pages/HamsterManager';
import { HamsterShowcase, HamsterDetail } from './pages/HamsterShowcase';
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

const App: React.FC = () => {
  return (
    <Router>
      <Seo />
      <Layout>
        <Routes>
          <Route path="/" element={<><Hub /><HomeIntro /></>} />
          <Route path="/farm" element={<ToolPage path="/farm"><FarmCalc /></ToolPage>} />
          <Route path="/whale" element={<ToolPage path="/whale"><WhalePlanner /></ToolPage>} />
          <Route path="/efficiency" element={<ToolPage path="/efficiency"><EfficiencyCalc /></ToolPage>} />
          <Route path="/burn" element={<ToolPage path="/burn"><BurnPlanner /></ToolPage>} />
          <Route path="/event" element={<EventPass />} />
          <Route path="/ranking" element={<ToolPage path="/ranking"><Ranking /></ToolPage>} />
          <Route path="/organizer" element={<ToolPage path="/organizer"><RoomOrganizer /></ToolPage>} />
          <Route path="/room-organizer" element={<ToolPage path="/organizer"><RoomOrganizer /></ToolPage>} />
          <Route path="/hamsters" element={<HamsterShowcase />} />
          <Route path="/hamsters/gerenciador" element={<ToolPage path="/hamsters/gerenciador"><HamsterManager /></ToolPage>} />
          <Route path="/hamsters/:slug" element={<HamsterDetail />} />
          <Route path="/guias" element={<GuidesIndex />} />
          <Route path="/guias/:slug" element={<GuidePage />} />
          <Route path="/novidades" element={<NewsIndex />} />
          <Route path="/novidades/:slug" element={<NewsPostPage />} />
          <Route path="/sobre" element={<StaticPage path="/sobre" />} />
          <Route path="/contato" element={<StaticPage path="/contato" />} />
          <Route path="/privacidade" element={<StaticPage path="/privacidade" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;

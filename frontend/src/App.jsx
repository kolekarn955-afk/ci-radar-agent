import React, { useState } from 'react';
import { Brand, Sidebar } from './components/Shell.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Scraper    from './pages/Scraper.jsx';
import Pricing    from './pages/Pricing.jsx';
import Gaps       from './pages/Gaps.jsx';
import Recos      from './pages/Recos.jsx';
import Chat       from './pages/Chat.jsx';

const TITLES = {
  dashboard: { title: 'Dashboard' },
  scraper:   { title: 'Scraper' },
  pricing:   { title: 'Pricing' },
  gaps:      { title: 'Gaps' },
  reco:      { title: 'Recos' },
  chat:      { title: 'Chat' }
};

export default function App() {
  const [active, setActive] = useState('dashboard');

  return (
    <div className="min-h-screen flex bg-soft-mesh">
      <Sidebar active={active} onNav={setActive} />

      <div className="flex-1 min-w-0">
        {/* mobile top bar */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-sky-100 bg-white/70 backdrop-blur">
          <Brand />
        </div>

        <main className="p-6 md:p-8 max-w-[1400px] mx-auto">
          {active === 'dashboard' && <Dashboard />}
          {active === 'scraper'   && <Scraper />}
          {active === 'pricing'   && <Pricing />}
          {active === 'gaps'      && <Gaps />}
          {active === 'reco'      && <Recos />}
          {active === 'chat'      && <Chat />}
        </main>
      </div>
    </div>
  );
}

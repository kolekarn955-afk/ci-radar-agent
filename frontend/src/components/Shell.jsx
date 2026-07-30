import React from 'react';

export function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="radar animate-sweep" />
      <div className="leading-tight">
        <div className="font-display text-lg font-bold text-bark-900">CI Radar</div>
        <div className="text-[11px] uppercase tracking-widest text-sky-700">E-Commerce Intelligence</div>
      </div>
    </div>
  );
}

export function Sidebar({ active, onNav }) {
  const items = [
    { key: 'dashboard', label: 'Dashboard',      icon: '◐' },
    { key: 'scraper',   label: 'Scraper & Feed', icon: '⌖' },
    { key: 'pricing',   label: 'Pricing & Stock',icon: '◈' },
    { key: 'gaps',      label: 'Feature Gaps',   icon: '◉' },
    { key: 'reco',      label: 'Pricing Recos',  icon: '↯' },
    { key: 'chat',      label: 'Q&A Assistant',  icon: '◔' }
  ];
  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col gap-1 p-4 border-r border-sky-100 bg-white/60 backdrop-blur">
      <div className="px-2 pt-2 pb-6"><Brand /></div>
      <nav className="flex flex-col gap-1">
        {items.map((it) => (
          <button
            key={it.key}
            onClick={() => onNav(it.key)}
            className={`nav-link text-left ${active === it.key ? 'active' : ''}`}
          >
            <span className="text-base w-5 inline-block text-sky-700">{it.icon}</span>
            <span>{it.label}</span>
          </button>
        ))}
      </nav>
      <div className="mt-auto p-3 rounded-xl bg-bark-50 border border-bark-100 text-xs text-bark-700">
        <div className="font-semibold text-bark-800 mb-1">Provider</div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
          GitHub Models · <span className="font-mono">gpt-4o-mini</span>
        </div>
      </div>
    </aside>
  );
}

export function Topbar({ title, subtitle, right }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="section-title">{title}</h1>
        {subtitle && <p className="section-sub mt-1">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">{right}</div>
    </div>
  );
}

export function StatTile({ label, value, hint, tone = 'sky' }) {
  const tones = {
    sky:  'from-sky-50 to-white text-sky-800',
    bark: 'from-bark-50 to-white text-bark-800',
    good: 'from-emerald-50 to-white text-emerald-800',
    bad:  'from-rose-50 to-white text-rose-800',
    warn: 'from-amber-50 to-white text-amber-800'
  };
  return (
    <div className="stat-tile">
      <div className={`inline-block text-[11px] uppercase tracking-widest px-2 py-1 rounded-full bg-gradient-to-r ${tones[tone]}`}>
        {label}
      </div>
      <div className="mt-3 text-3xl font-display font-bold text-bark-900">{value}</div>
      {hint && <div className="mt-1 text-xs text-bark-600">{hint}</div>}
    </div>
  );
}

export function Card({ title, action, children, className = '' }) {
  return (
    <div className={`glass-card p-5 ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between mb-4">
          {title && <h3 className="font-display text-lg font-semibold text-bark-900">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function Pill({ children, tone = 'sky' }) {
  const map = {
    sky:  'chip-sky',
    bark: 'chip-bark',
    warn: 'chip-warn',
    good: 'chip-good',
    bad:  'chip-bad'
  };
  return <span className={map[tone]}>{children}</span>;
}

export function EmptyState({ children, action }) {
  return (
    <div className="text-center py-12 text-bark-500">
      <div className="mx-auto mb-3 w-10 h-10 rounded-full bg-sky-100 border border-sky-200 grid place-items-center text-sky-600">⌖</div>
      <div className="text-sm">{children}</div>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

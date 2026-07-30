import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { Card, Pill, Topbar, EmptyState } from '../components/Shell.jsx';
import { GapBars } from '../components/Charts.jsx';

export default function Gaps() {
  const [gaps, setGaps] = useState([]);
  const [window, setWindow] = useState(30);

  useEffect(() => {
    api.gaps({ window }).then(setGaps).catch(() => setGaps([]));
  }, [window]);

  return (
    <div className="space-y-6">
      <Topbar
        title="Feature-Gap Analyzer"
        subtitle="Customer complaints clustered into normalized product-development opportunities."
        right={
          <div className="flex items-center gap-1 bg-white border border-sky-100 rounded-xl p-1">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                onClick={() => setWindow(d)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  window === d ? 'bg-sky-600 text-white' : 'text-bark-700 hover:bg-sky-50'
                }`}
              >{d}d</button>
            ))}
          </div>
        }
      />

      <div className="grid lg:grid-cols-3 gap-6">
        <Card title="Volume by topic" className="lg:col-span-2">
          {gaps.length === 0 ? <EmptyState>No complaints in this window.</EmptyState> : <GapBars gaps={gaps} />}
        </Card>
        <Card title="Opportunity score">
          {gaps.length === 0 ? <EmptyState>Nothing scored yet.</EmptyState> : (
            <ul className="space-y-3">
              {gaps.slice(0, 5).map((g) => {
                const opportunity = Math.min(100, Math.round(g.count * 18 + Math.abs(g.avg_sentiment) * 35));
                return (
                  <li key={g.topic}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-bark-900">{g.topic}</span>
                      <Pill tone={opportunity > 70 ? 'good' : 'sky'}>{opportunity}</Pill>
                    </div>
                    <div className="h-1.5 rounded-full bg-sky-50 mt-1.5 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-sky-500 to-bark-500" style={{ width: `${opportunity}%` }} />
                    </div>
                    <div className="text-[11px] text-bark-500 mt-1">
                      {g.count} mentions · avg sentiment {g.avg_sentiment}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Examples per topic">
        {gaps.length === 0 ? <EmptyState>No data.</EmptyState> : (
          <div className="grid md:grid-cols-2 gap-4">
            {gaps.map((g) => (
              <div key={g.topic} className="p-4 rounded-xl border border-sky-100 bg-sky-50/40">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-bark-900">{g.topic}</div>
                  <div className="flex items-center gap-1">
                    {g.affected_brands.map((b) => <Pill key={b} tone="bark">{b}</Pill>)}
                  </div>
                </div>
                <ul className="space-y-2">
                  {g.examples.map((ex, i) => (
                    <li key={i} className="text-sm text-bark-700">
                      <span className="text-[10px] uppercase tracking-wider text-sky-700 mr-1">{ex.source}</span>
                      “{ex.text}”
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

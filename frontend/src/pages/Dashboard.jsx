import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { Card, Pill, StatTile, Topbar, EmptyState } from '../components/Shell.jsx';
import { GapBars, SalesArea, SentimentLine } from '../components/Charts.jsx';

export default function Dashboard() {
  const [health, setHealth] = useState(null);
  const [pricing, setPricing] = useState([]);
  const [gaps, setGaps] = useState([]);
  const [recs, setRecs] = useState([]);
  const [err, setErr] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [h, p, g, r] = await Promise.all([
          api.health(), api.pricing(), api.gaps(), api.recommend('Nimbus')
        ]);
        setHealth(h); setPricing(p); setGaps(g); setRecs(r);
      } catch (e) { setErr(e.message); }
    })();
  }, []);

  const competitors = pricing.filter((p) => p.brand !== 'Nimbus');
  const ours = pricing.filter((p) => p.brand === 'Nimbus');
  const negativeShare = (() => {
    const neg = competitors.filter((p) => (p.avg_sentiment ?? 0) < -0.2).length;
    return competitors.length ? Math.round((neg / competitors.length) * 100) : 0;
  })();

  return (
    <div className="space-y-6">
      <Topbar
        title="Radar Dashboard"
        subtitle="A live view of competitor sentiment, pricing pressure, and where to push next."
        right={<Pill tone="good">● Live snapshot</Pill>}
      />

      {err && <div className="p-3 rounded-xl bg-rose-50 text-rose-800 text-sm">{err}</div>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatTile label="Products tracked"  value={health?.counts.products ?? '—'} hint="Across all categories" />
        <StatTile label="Reviews ingested"  value={health?.counts.reviews ?? '—'} hint="Last 30 days" tone="bark" />
        <StatTile label="Competitor stockouts" value={competitors.filter((c) => (c.stock ?? 999) < 30).length} hint="Stock < 30" tone="warn" />
        <StatTile label="Negative share"    value={`${negativeShare}%`} hint="Competitors with sentiment < -0.2" tone={negativeShare > 50 ? 'bad' : 'good'} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card title="Top feature gaps" className="lg:col-span-2">
          {gaps.length === 0 ? <EmptyState>No negative-sentiment topics yet.</EmptyState>
            : <GapBars gaps={gaps} />}
        </Card>
        <Card title="Active recommendations" action={<Pill tone="sky">{recs.length}</Pill>}>
          {recs.length === 0 ? <EmptyState>No actions queued.</EmptyState> : (
            <ul className="space-y-3">
              {recs.slice(0, 4).map((r, i) => (
                <li key={i} className="p-3 rounded-xl bg-sky-50/60 border border-sky-100">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-bark-900 text-sm">
                      {r.competitor.brand} {r.competitor.name}
                    </div>
                    <Pill tone={r.action === 'small_uplift' ? 'good' : r.action === 'match_promo' ? 'warn' : 'sky'}>
                      {r.action.replace('_', ' ')}
                    </Pill>
                  </div>
                  <div className="text-xs text-bark-600 mt-1">{r.reason}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card title="Our products vs. MSRP" >
          <ul className="divide-y divide-sky-100">
            {ours.map((p, i) => (
              <li key={i} className="py-2 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-bark-900">{p.name}</div>
                  <div className="text-[11px] text-bark-500">MSRP ${p.msrp} · {p.retailer}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sky-700">${p.current_price}</div>
                  <div className="text-[11px] text-bark-500">stock {p.stock}</div>
                </div>
              </li>
            ))}
            {ours.length === 0 && <EmptyState>No own products in snapshot.</EmptyState>}
          </ul>
        </Card>
        <Card title="Competitor pricing pressure">
          <ul className="divide-y divide-sky-100">
            {competitors.map((p, i) => (
              <li key={i} className="py-2 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-bark-900">{p.brand} {p.name}</div>
                  <div className="text-[11px] text-bark-500">{p.retailer}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-bark-700">${p.current_price}</div>
                  <div className="text-[11px] flex justify-end gap-2">
                    <span className={`px-1.5 py-0.5 rounded ${p.stock < 30 ? 'bg-rose-100 text-rose-700' : 'bg-sky-100 text-sky-700'}`}>
                      stock {p.stock}
                    </span>
                    <span className={`px-1.5 py-0.5 rounded ${(p.avg_sentiment ?? 0) < -0.3 ? 'bg-rose-100 text-rose-700' : 'bg-bark-100 text-bark-700'}`}>
                      {Number(p.avg_sentiment ?? 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
            {competitors.length === 0 && <EmptyState>No competitor data.</EmptyState>}
          </ul>
        </Card>
      </div>
    </div>
  );
}

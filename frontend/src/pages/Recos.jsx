import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { Card, Pill, Topbar, EmptyState } from '../components/Shell.jsx';

const ACTION_META = {
  hold:         { tone: 'sky',  label: 'Hold' },
  campaign_push: { tone: 'good', label: 'Campaign push' },
  small_uplift: { tone: 'good', label: 'Small uplift' },
  match_promo:  { tone: 'warn', label: 'Match promo' }
};

export default function Recos() {
  const [recs, setRecs] = useState([]);
  const [brand, setBrand] = useState('Nimbus');
  const [pricing, setPricing] = useState([]);

  useEffect(() => {
    api.recommend(brand).then(setRecs).catch(() => setRecs([]));
    api.pricing().then(setPricing);
  }, [brand]);

  const brands = [...new Set(pricing.map((p) => p.brand))];

  return (
    <div className="space-y-6">
      <Topbar
        title="Dynamic Pricing Recommendations"
        subtitle="When competitor sentiment spikes negatively, here's the play — price or promo."
        right={
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="rounded-xl border border-sky-100 bg-white px-3 py-2 text-sm"
          >
            {brands.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        }
      />

      {recs.length === 0 ? (
        <Card><EmptyState>No actionable recommendations right now.</EmptyState></Card>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {recs.map((r, i) => {
            const meta = ACTION_META[r.action] || ACTION_META.hold;
            return (
              <Card
                key={i}
                title={`${r.competitor.brand} ${r.competitor.name}`}
                action={<Pill tone={meta.tone}>{meta.label}</Pill>}
              >
                <p className="text-sm text-bark-700">{r.reason}</p>

                <div className="grid grid-cols-3 gap-2 mt-4">
                  <div className="p-3 rounded-xl bg-sky-50 border border-sky-100">
                    <div className="text-[10px] uppercase tracking-widest text-sky-700">Competitor price</div>
                    <div className="font-mono text-lg text-bark-900">${r.competitor.current_price}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-bark-50 border border-bark-100">
                    <div className="text-[10px] uppercase tracking-widest text-bark-700">Competitor stock</div>
                    <div className="font-mono text-lg text-bark-900">{r.competitor.stock}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                    <div className="text-[10px] uppercase tracking-widest text-amber-700">3w price Δ</div>
                    <div className="font-mono text-lg text-bark-900">{r.price_drop_3w_pct}%</div>
                  </div>
                </div>

                {r.our_product && (
                  <div className="mt-3 p-3 rounded-xl bg-white border border-sky-100">
                    <div className="text-[10px] uppercase tracking-widest text-bark-500">Our matching product</div>
                    <div className="text-sm text-bark-900 font-semibold">
                      {r.our_product.name} · ${r.our_product.current_price} · stock {r.our_product.stock}
                    </div>
                  </div>
                )}

                {r.promo && (
                  <div className="mt-3 p-3 rounded-xl bg-gradient-to-r from-sky-50 to-bark-50 border border-sky-100">
                    <div className="text-[10px] uppercase tracking-widest text-sky-700">Promo plan</div>
                    <div className="font-semibold text-bark-900">{r.promo.headline}</div>
                    <div className="text-xs text-bark-700">
                      Angle: <span className="text-sky-700">{r.promo.angle}</span> · Channel: {r.promo.channel} · Budget: {r.promo.budget}
                    </div>
                  </div>
                )}

                {r.suggested_delta_pct ? (
                  <div className="mt-3 text-sm">
                    Suggested price adjustment:{' '}
                    <span className="font-semibold text-emerald-700">+{r.suggested_delta_pct}%</span>
                  </div>
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

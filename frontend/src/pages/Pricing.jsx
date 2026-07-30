import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { Card, Pill, Topbar } from '../components/Shell.jsx';
import { PriceStockChart, SalesArea } from '../components/Charts.jsx';

export default function Pricing() {
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState([]);
  const [sales, setSales] = useState([]);

  useEffect(() => {
    (async () => {
      const p = await api.pricing();
      setRows(p);
      if (p.length) setSelected(p[0].product_id);
    })();
  }, []);

  useEffect(() => {
    if (!selected) return;
    (async () => {
      const [h, s] = await Promise.all([api.priceHistory(selected), api.sales(selected)]);
      setHistory(h); setSales(s);
    })();
  }, [selected]);

  return (
    <div className="space-y-6">
      <Topbar
        title="Price & Inventory"
        subtitle="SQL join of competitor pricing tables, stock levels, and historical sales trends — with sentiment overlay."
      />

      <Card title="Products in this view">
        <div className="flex flex-wrap gap-2">
          {rows.map((r) => (
            <button
              key={`${r.product_id}-${r.retailer}`}
              onClick={() => setSelected(r.product_id)}
              className={`px-3 py-1.5 rounded-xl text-sm border transition ${
                selected === r.product_id
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-bark-800 border-sky-100 hover:bg-sky-50'
              }`}
            >
              {r.brand} {r.name} <span className="text-[10px] opacity-70">· {r.retailer}</span>
            </button>
          ))}
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card title="Price & stock — 8 weeks">
          {history.length ? <PriceStockChart rows={history} /> : <div className="text-bark-500 text-sm">No history.</div>}
        </Card>
        <Card title="Sales trend — 8 weeks">
          {sales.length ? <SalesArea rows={sales} /> : <div className="text-bark-500 text-sm">No sales data.</div>}
        </Card>
      </div>

      <Card title="Joined pricing & inventory table">
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-bark-500 text-[11px] uppercase tracking-wider">
                <th className="py-2 pr-3">Product</th>
                <th className="py-2 pr-3">Retailer</th>
                <th className="py-2 pr-3">Price</th>
                <th className="py-2 pr-3">Stock</th>
                <th className="py-2 pr-3">Units / wk</th>
                <th className="py-2 pr-3">Sentiment 7d</th>
                <th className="py-2 pr-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {rows.map((r, i) => (
                <tr key={i} className="hover:bg-sky-50/40">
                  <td className="py-2 pr-3 font-medium text-bark-900">{r.brand} {r.name}</td>
                  <td className="py-2 pr-3 text-bark-700">{r.retailer}</td>
                  <td className="py-2 pr-3 font-mono text-sky-700">${r.current_price}</td>
                  <td className="py-2 pr-3">
                    <Pill tone={r.stock < 30 ? 'bad' : r.stock < 80 ? 'warn' : 'good'}>{r.stock}</Pill>
                  </td>
                  <td className="py-2 pr-3 font-mono text-bark-700">{r.units_sold ?? '—'}</td>
                  <td className="py-2 pr-3">
                    <Pill tone={(r.avg_sentiment ?? 0) < -0.2 ? 'bad' : (r.avg_sentiment ?? 0) > 0.2 ? 'good' : 'warn'}>
                      {Number(r.avg_sentiment ?? 0).toFixed(2)}
                    </Pill>
                  </td>
                  <td className="py-2 pr-3 text-bark-500 text-xs">{r.price_recorded_at?.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

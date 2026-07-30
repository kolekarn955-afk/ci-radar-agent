import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { Card, Pill, Topbar, EmptyState } from '../components/Shell.jsx';

const SOURCES = ['amazon', 'youtube', 'tiktok', 'reddit', 'blog', 'twitter', 'podcast'];

export default function Scraper() {
  const [data, setData] = useState({ reviews: [], transcripts: [] });
  const [products, setProducts] = useState([]);
  const [err, setErr] = useState(null);
  const [form, setForm] = useState({
    product_id: 2, source: 'amazon', text: 'Battery life is awful, only 3 hours with ANC on.', author: 'demo.user'
  });
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const [feed, h] = await Promise.all([api.feed(), api.health()]);
      setData(feed);
      // crude: derive product list from health counts isn't enough — we re-fetch from pricing
      const p = await api.pricing();
      const seen = new Map();
      for (const row of p) seen.set(row.product_id, { id: row.product_id, name: `${row.brand} ${row.name}` });
      setProducts([...seen.values()]);
    } catch (e) { setErr(e.message); }
  }
  useEffect(() => { load(); }, []);

  async function submit() {
    setBusy(true);
    try {
      await api.ingest(form);
      await load();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }

  const merged = [
    ...data.reviews.map((r) => ({ ...r, kind: 'review' })),
    ...data.transcripts.map((t) => ({ ...t, kind: 'transcript' }))
  ].sort((a, b) => (a.id < b.id ? 1 : -1));

  return (
    <div className="space-y-6">
      <Topbar
        title="Scraper & Transcript Parser"
        subtitle="Ingest unformatted customer reviews, social-media video transcripts, and blog posts — tagged with sentiment and topic."
      />

      {err && <div className="p-3 rounded-xl bg-rose-50 text-rose-800 text-sm">{err}</div>}

      <div className="grid lg:grid-cols-3 gap-6">
        <Card title="New ingestion" className="lg:col-span-1">
          <div className="space-y-3">
            <label className="block text-xs uppercase tracking-wide text-bark-600">Product</label>
            <select
              className="w-full rounded-xl border border-sky-100 bg-white px-3 py-2 text-sm"
              value={form.product_id}
              onChange={(e) => setForm({ ...form, product_id: Number(e.target.value) })}
            >
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>

            <label className="block text-xs uppercase tracking-wide text-bark-600">Source</label>
            <div className="flex flex-wrap gap-2">
              {SOURCES.map((s) => (
                <button
                  key={s}
                  onClick={() => setForm({ ...form, source: s })}
                  className={`px-3 py-1 rounded-full text-xs border transition ${
                    form.source === s
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-bark-700 border-sky-100 hover:bg-sky-50'
                  }`}
                >{s}</button>
              ))}
            </div>

            <label className="block text-xs uppercase tracking-wide text-bark-600">Author / creator</label>
            <input
              className="w-full rounded-xl border border-sky-100 bg-white px-3 py-2 text-sm"
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
            />

            <label className="block text-xs uppercase tracking-wide text-bark-600">Raw text</label>
            <textarea
              rows={4}
              className="w-full rounded-xl border border-sky-100 bg-white px-3 py-2 text-sm"
              value={form.text}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
            />

            <button onClick={submit} disabled={busy} className="btn-primary w-full justify-center">
              {busy ? 'Parsing…' : 'Parse & ingest'}
            </button>
          </div>
        </Card>

        <Card title="Live feed" action={<Pill tone="bark">{merged.length} items</Pill>} className="lg:col-span-2">
          {merged.length === 0 ? <EmptyState>No items ingested yet.</EmptyState> : (
            <ul className="divide-y divide-sky-100 max-h-[480px] overflow-auto">
              {merged.map((it) => {
                const sent = it.sentiment ?? 0;
                const tone = sent < -0.4 ? 'bad' : sent > 0.4 ? 'good' : 'warn';
                return (
                  <li key={`${it.kind}-${it.id}`} className="py-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Pill tone={it.kind === 'review' ? 'sky' : 'bark'}>{it.kind}</Pill>
                      <span className="text-xs text-bark-500">· {it.source}</span>
                      <span className="text-xs text-bark-500">· {(it.author || it.creator) ?? 'anon'}</span>
                      <Pill tone={tone}>{sent.toFixed(2)}</Pill>
                    </div>
                    <div className="text-sm text-bark-800">{it.text || it.excerpt}</div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

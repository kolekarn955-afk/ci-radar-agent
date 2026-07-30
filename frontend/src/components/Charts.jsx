import React from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, AreaChart, Area,
  BarChart, Bar, Legend, ReferenceLine
} from 'recharts';

const sky = '#0ea5e9';
const skyDark = '#0369a1';
const bark = '#7e573a';

export function PriceStockChart({ rows = [] }) {
  // rows: [{ recorded_at, retailer, price, stock }]
  const data = rows.map((r) => ({ ...r, date: r.recorded_at?.slice(5) }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e0f2fe" />
        <XAxis dataKey="date" stroke="#7e573a" fontSize={11} />
        <YAxis yAxisId="left" stroke={sky} fontSize={11} domain={['auto', 'auto']} />
        <YAxis yAxisId="right" orientation="right" stroke={bark} fontSize={11} domain={[0, 'auto']} />
        <Tooltip
          contentStyle={{ background: 'white', border: '1px solid #bae6fd', borderRadius: 12, fontSize: 12 }}
        />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Line yAxisId="left"  type="monotone" dataKey="price" stroke={sky} strokeWidth={2} dot={false} name="Price" />
        <Line yAxisId="right" type="monotone" dataKey="stock" stroke={bark} strokeWidth={2} dot={false} name="Stock" />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function SalesArea({ rows = [] }) {
  const data = rows.map((r) => ({ ...r, week: r.week_start?.slice(5) }));
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="salesfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stopColor={sky} stopOpacity={0.55} />
            <stop offset="100%" stopColor={sky} stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e0f2fe" />
        <XAxis dataKey="week" stroke="#7e573a" fontSize={11} />
        <YAxis stroke="#0369a1" fontSize={11} />
        <Tooltip contentStyle={{ background: 'white', border: '1px solid #bae6fd', borderRadius: 12, fontSize: 12 }} />
        <Area type="monotone" dataKey="units_sold" stroke={skyDark} fill="url(#salesfill)" name="Units sold" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function GapBars({ gaps = [] }) {
  const data = gaps.map((g) => ({ topic: g.topic, count: g.count, sentiment: g.avg_sentiment }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
        <CartesianGrid stroke="#e0f2fe" strokeDasharray="3 3" />
        <XAxis type="number" stroke="#7e573a" fontSize={11} />
        <YAxis dataKey="topic" type="category" stroke="#7e573a" fontSize={11} width={180} />
        <Tooltip contentStyle={{ background: 'white', border: '1px solid #bae6fd', borderRadius: 12, fontSize: 12 }} />
        <Bar dataKey="count" fill={sky} radius={[0, 8, 8, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SentimentLine({ rows = [] }) {
  // rows: [{ product_id, name, points: [{date, sentiment}] }]
  const byDate = new Map();
  for (const r of rows) {
    for (const p of r.points || []) {
      const k = p.date;
      if (!byDate.has(k)) byDate.set(k, { date: p.date?.slice(5) });
      byDate.get(k)[r.name] = p.sentiment;
    }
  }
  const data = [...byDate.values()].sort((a, b) => (a.date > b.date ? 1 : -1));
  const palette = ['#0ea5e9', '#7e573a', '#0369a1', '#9c6f47', '#0284c7'];
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#e0f2fe" strokeDasharray="3 3" />
        <XAxis dataKey="date" stroke="#7e573a" fontSize={11} />
        <YAxis domain={[-1, 1]} stroke="#7e573a" fontSize={11} />
        <Tooltip contentStyle={{ background: 'white', border: '1px solid #bae6fd', borderRadius: 12, fontSize: 12 }} />
        <ReferenceLine y={0} stroke="#bae6fd" />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        {rows.map((r, i) => (
          <Line
            key={r.product_id}
            type="monotone"
            dataKey={r.name}
            stroke={palette[i % palette.length]}
            strokeWidth={2}
            dot={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

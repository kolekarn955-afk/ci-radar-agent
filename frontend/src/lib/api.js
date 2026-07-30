// Thin fetch wrapper. Frontend dev server proxies /api -> http://localhost:5050
const base = '/api';

async function http(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const msg = (data && data.error) || res.statusText;
    throw new Error(`${res.status} ${msg}`);
  }
  return data;
}

export const api = {
  health:        () => http('GET',  '/health'),
  feed:          (q={}) => http('GET',  '/scraper/feed' + qs(q)),
  ingest:        (body) => http('POST', '/scraper/ingest', body),
  pricing:       () => http('GET',  '/pricing/overview'),
  priceHistory:  (id, days=56) => http('GET', `/pricing/history/${id}?days=${days}`),
  sales:         (id, weeks=8) => http('GET', `/pricing/sales/${id}?weeks=${weeks}`),
  gaps:          (q={}) => http('GET',  '/gaps' + qs(q)),
  recommend:     (brand='Nimbus') => http('GET', `/pricing/recommend?brand=${brand}`),
  provider:      () => http('GET',  '/chat/provider'),
  chat:          (body) => http('POST', '/chat', body)
};

function qs(obj) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== null && v !== '') sp.set(k, v);
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

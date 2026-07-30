// Feature 1 — Scraper & Transcript Parser
// In a real product this would call Apify / Playwright / Whisper.
// For the prototype we expose a deterministic simulator that produces
// structured fields the rest of the pipeline can consume.
import db from '../db/index.js';

const COMPLAINT_LEX = {
  battery: ['battery', 'short battery', 'dies in', '3 hours', 'lasts', 'charge'],
  connection: ['disconnect', 'pairing', 'bluetooth', 'drops', 'unusable'],
  heart_rate: ['heart rate', 'inaccurate', 'bpm', 'sensor'],
  build: ['cheap', 'plastic', 'bulky', 'flicker', 'cracks'],
  price: ['overpriced', 'too expensive', 'waste of money']
};

const POSITIVE_LEX = {
  battery: ['long battery', 'all day', 'incredible battery'],
  comfort: ['comfortable', 'lightweight', 'fit great'],
  sound: ['great sound', 'best earbuds', 'amazing audio'],
  value: ['great for the price', 'worth it', 'good value']
};

function scoreText(text, lex) {
  const t = (text || '').toLowerCase();
  let s = 0;
  for (const kws of Object.values(lex)) {
    for (const k of kws) {
      if (t.includes(k)) s += 1;
    }
  }
  // squash to -1..1
  return Math.max(-1, Math.min(1, s === 0 ? 0 : Math.tanh(s / 2)));
}

function inferComplaintTopic(text) {
  const t = (text || '').toLowerCase();
  for (const [topic, kws] of Object.entries(COMPLAINT_LEX)) {
    if (kws.some((k) => t.includes(k))) return topic;
  }
  return null;
}

function inferPraiseTopic(text) {
  const t = (text || '').toLowerCase();
  for (const [topic, kws] of Object.entries(POSITIVE_LEX)) {
    if (kws.some((k) => t.includes(k))) return topic;
  }
  return null;
}

/**
 * Simulate ingesting a raw input. If `text` looks like a known review it
 * is tagged; if it's a transcript we keep the source field intact.
 */
export function ingestRaw({ text, source = 'web', product_id, author = 'unknown', url = null }) {
  if (!text || !product_id) {
    throw new Error('text and product_id are required');
  }
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(product_id);
  if (!product) throw new Error(`Unknown product_id ${product_id}`);

  const sentiment = scoreText(text, { ...COMPLAINT_LEX, ...POSITIVE_LEX });
  const complaint = inferComplaintTopic(text);
  const praise = inferPraiseTopic(text);
  const created_at = new Date().toISOString();

  if (['youtube', 'tiktok', 'podcast'].includes(source)) {
    const stmt = db.prepare(
      `INSERT INTO transcripts (product_id, source, creator, url, excerpt, sentiment, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const info = stmt.run(product_id, source, author, url, text, sentiment, created_at);
    return { id: info.lastInsertRowid, kind: 'transcript', sentiment, complaint, praise, product };
  } else {
    const stmt = db.prepare(
      `INSERT INTO reviews (product_id, source, author, rating, text, sentiment, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const rating = Math.max(1, Math.min(5, Math.round(3 + sentiment * 2)));
    const info = stmt.run(product_id, source, author, rating, text, sentiment, created_at);
    return { id: info.lastInsertRowid, kind: 'review', sentiment, complaint, praise, product, rating };
  }
}

export function listRecent({ productId = null, limit = 50 } = {}) {
  const reviews = productId
    ? db.prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY id DESC LIMIT ?').all(productId, limit)
    : db.prepare('SELECT * FROM reviews ORDER BY id DESC LIMIT ?').all(limit);
  const transcripts = productId
    ? db.prepare('SELECT * FROM transcripts WHERE product_id = ? ORDER BY id DESC LIMIT ?').all(productId, limit)
    : db.prepare('SELECT * FROM transcripts ORDER BY id DESC LIMIT ?').all(limit);
  return { reviews, transcripts };
}

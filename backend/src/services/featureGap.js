// Feature 3 — Feature-Gap Analyzer
// Groups customer complaints about competitor products into a small set of
// normalized topics so product/engineering can act on them.
import db from '../db/index.js';

const KEYWORDS = {
  'short battery life': ['battery', 'dies in', 'lasts', '3 hours', 'charge'],
  'bluetooth / connection drops': ['disconnect', 'pairing', 'bluetooth', 'drops', 'unusable'],
  'inaccurate heart-rate sensor': ['heart rate', 'inaccurate', 'bpm', 'sensor'],
  'cheap build / plastic feel': ['cheap', 'plastic', 'cracks', 'bulky'],
  'screen flicker / sunlight readability': ['flicker', 'sunlight', 'display', 'brighter'],
  'poor noise cancellation': ['anc', 'noise', 'cancellation', 'ambient'],
  'overpriced': ['overpriced', 'too expensive', 'waste of money']
};

function classify(text) {
  const t = (text || '').toLowerCase();
  const hits = [];
  for (const [topic, kws] of Object.entries(KEYWORDS)) {
    if (kws.some((k) => t.includes(k))) hits.push(topic);
  }
  return hits;
}

/**
 * Return complaint clusters grouped by topic for a given competitor product
 * (or across all products when productId is null). Output is suitable for
 * feeding into a roadmap prioritization view.
 */
export function analyzeGaps({ productId = null, windowDays = 30 } = {}) {
  const params = [productId, `-${windowDays} day`];
  const reviews = productId
    ? db
        .prepare(
          `SELECT r.*, p.brand, p.name
           FROM reviews r JOIN products p ON p.id = r.product_id
           WHERE r.product_id = ? AND r.created_at >= datetime('now', ?)
           ORDER BY r.id DESC`
        )
        .all(...params)
    : db
        .prepare(
          `SELECT r.*, p.brand, p.name
           FROM reviews r JOIN products p ON p.id = r.product_id
           WHERE r.created_at >= datetime('now', ?)
           ORDER BY r.id DESC`
        )
        .all(params[1]);

  const transcripts = productId
    ? db
        .prepare(
          `SELECT t.*, p.brand, p.name
           FROM transcripts t JOIN products p ON p.id = t.product_id
           WHERE t.product_id = ? AND t.created_at >= datetime('now', ?)
           ORDER BY t.id DESC`
        )
        .all(...params)
    : db
        .prepare(
          `SELECT t.*, p.brand, p.name
           FROM transcripts t JOIN products p ON p.id = t.product_id
           WHERE t.created_at >= datetime('now', ?)
           ORDER BY t.id DESC`
        )
        .all(params[1]);

  const clusters = {};
  for (const item of [...reviews, ...transcripts]) {
    if ((item.sentiment ?? 0) > -0.1) continue;
    const topics = classify(item.text || item.excerpt);
    for (const t of topics) {
      clusters[t] ||= {
        topic: t,
        count: 0,
        avg_sentiment: 0,
        examples: [],
        affected_brands: new Set()
      };
      const c = clusters[t];
      c.count += 1;
      c.avg_sentiment += item.sentiment;
      if (c.examples.length < 3) {
        c.examples.push({
          brand: item.brand,
          product: item.name,
          text: item.text || item.excerpt,
          source: item.source
        });
      }
      c.affected_brands.add(item.brand);
    }
  }

  return Object.values(clusters)
    .map((c) => ({
      topic: c.topic,
      count: c.count,
      avg_sentiment: +(c.avg_sentiment / c.count).toFixed(2),
      examples: c.examples,
      affected_brands: [...c.affected_brands]
    }))
    .sort((a, b) => b.count - a.count);
}

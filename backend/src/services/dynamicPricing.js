// Feature 4 — Dynamic Pricing Recommendation Engine
// Recommends price actions for *our* products when negative competitor
// sentiment spikes (a competitor's weakness is our marketing moment).
import db from '../db/index.js';
import { analyzeGaps } from './featureGap.js';

function pct(curr, target) {
  if (!curr) return 0;
  return +(((target - curr) / curr) * 100).toFixed(2);
}

/**
 * Simple, explainable rule engine — easy to demo, easy to swap for ML later.
 *
 *   if competitor sentiment dropped > 0.3 in last 7d for a topic that *we* are
 *   strong on  → recommend a slight price premium + a promo that emphasizes
 *                 that topic.
 *   if competitor stock is low and our stock is healthy   → recommend a
 *                                                          small +5% bump.
 *   if competitor just dropped price by > 8%              → recommend a
 *                                                          matching promo.
 */
export function recommend({ ourBrand = 'Nimbus' } = {}) {
  const sql = `
  WITH latest_price AS (
    SELECT p.* FROM pricing_history p
    JOIN (
      SELECT product_id, retailer, MAX(recorded_at) AS rec
      FROM pricing_history GROUP BY product_id, retailer
    ) m ON m.product_id = p.product_id AND m.retailer = p.retailer AND m.rec = p.recorded_at
  ),
  prior_price AS (
    SELECT p.* FROM pricing_history p
    JOIN (
      SELECT product_id, retailer, MAX(recorded_at) AS rec
      FROM pricing_history WHERE recorded_at <= datetime('now', '-21 day')
      GROUP BY product_id, retailer
    ) m ON m.product_id = p.product_id AND m.retailer = p.retailer AND m.rec = p.recorded_at
  )
  SELECT
    prod.id, prod.brand, prod.name, prod.msrp,
    lp.retailer, lp.price AS current_price, lp.stock,
    pp.price AS price_3w_ago
  FROM products prod
  LEFT JOIN latest_price lp ON lp.product_id = prod.id
  LEFT JOIN prior_price pp ON pp.product_id = prod.id AND pp.retailer = lp.retailer
  `;
  const rows = db.prepare(sql).all();

  const ours = rows.filter((r) => r.brand === ourBrand && r.retailer);
  const theirs = rows.filter((r) => r.brand !== ourBrand && r.retailer);
  const gaps = analyzeGaps({ windowDays: 30 });

  const recs = [];
  for (const competitor of theirs) {
    const sentimentGaps = gaps.filter((g) => g.affected_brands.includes(competitor.brand));
    const droppedPrice =
      competitor.price_3w_ago && competitor.price_3w_ago > 0
        ? pct(competitor.price_3w_ago, competitor.current_price)
        : 0;
    const stockLow = (competitor.stock ?? 0) < 30;
    const topComplaint = sentimentGaps[0];

    let action = 'hold';
    let reason = 'No actionable signal detected.';
    let suggestedDelta = 0;
    let promo = null;

    if (topComplaint && topComplaint.avg_sentiment < -0.5 && topComplaint.count >= 2) {
      // competitor is bleeding on a known axis
      action = 'campaign_push';
      suggestedDelta = 0; // keep price, spend on promo
      promo = {
        headline: `Lean into your strength vs. ${competitor.brand} ${competitor.name.split(' ').slice(-1)[0]}`,
        angle: topComplaint.topic,
        channel: 'meta + google shopping',
        budget: 'medium'
      };
      reason = `Negative spike on "${topComplaint.topic}" (${topComplaint.count} mentions, avg ${topComplaint.avg_sentiment}). Promote the gap.`;
    } else if (stockLow) {
      action = 'small_uplift';
      suggestedDelta = +5; // +5%
      reason = `${competitor.brand} ${competitor.name} stock is low (${competitor.stock}). We can lift price modestly.`;
    } else if (droppedPrice <= -8) {
      action = 'match_promo';
      suggestedDelta = 0;
      promo = {
        headline: `Match the price war on ${competitor.name}`,
        angle: 'price match + free shipping',
        channel: 'google shopping + retargeting',
        budget: 'high'
      };
      reason = `${competitor.brand} dropped price by ${droppedPrice}% vs 3w ago. Counter with a promo.`;
    }

    if (action !== 'hold') {
      recs.push({
        competitor: {
          id: competitor.id,
          brand: competitor.brand,
          name: competitor.name,
          current_price: competitor.current_price,
          stock: competitor.stock
        },
        action,
        reason,
        suggested_delta_pct: suggestedDelta,
        promo,
        complaint_signal: topComplaint
          ? { topic: topComplaint.topic, count: topComplaint.count, avg_sentiment: topComplaint.avg_sentiment }
          : null,
        price_drop_3w_pct: droppedPrice
      });
    }
  }

  // own-product context for each rec
  for (const r of recs) {
    const match = ours.find(
      (o) => o.category === rows.find((x) => x.id === r.competitor.id).category
    );
    r.our_product = match
      ? { id: match.id, name: match.name, current_price: match.current_price, stock: match.stock, retailer: match.retailer }
      : null;
  }
  return recs;
}

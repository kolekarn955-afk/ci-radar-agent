// Feature 2 — Price & Inventory SQL Join
// Joins pricing_history with sales_trends and the review-derived sentiment
// so the UI can show price vs. stock vs. sentiment side by side.
import db from '../db/index.js';

/**
 * Latest price per (product, retailer), joined to the most recent week
 * of sales, plus rolling 7-day sentiment.
 */
export function getLatestPricingWithInventory() {
  const sql = `
  WITH latest_price AS (
    SELECT p.* FROM pricing_history p
    JOIN (
      SELECT product_id, retailer, MAX(recorded_at) AS rec
      FROM pricing_history
      GROUP BY product_id, retailer
    ) m ON m.product_id = p.product_id
        AND m.retailer = p.retailer
        AND m.rec = p.recorded_at
  ),
  latest_sales AS (
    SELECT product_id, units_sold, revenue, week_start
    FROM sales_trends
    WHERE (product_id, week_start) IN (
      SELECT product_id, MAX(week_start) FROM sales_trends GROUP BY product_id
    )
  ),
  sentiment_7d AS (
    SELECT product_id, AVG(sentiment) AS avg_sentiment, COUNT(*) AS n
    FROM reviews
    WHERE created_at >= datetime('now', '-7 day')
    GROUP BY product_id
  )
  SELECT
    prod.id            AS product_id,
    prod.brand,
    prod.name,
    prod.category,
    prod.msrp,
    lp.retailer,
    lp.price           AS current_price,
    lp.stock,
    lp.recorded_at     AS price_recorded_at,
    ls.units_sold,
    ls.revenue,
    s7.avg_sentiment,
    s7.n               AS review_count_7d
  FROM products prod
  LEFT JOIN latest_price lp ON lp.product_id = prod.id
  LEFT JOIN latest_sales ls ON ls.product_id = prod.id
  LEFT JOIN sentiment_7d s7 ON s7.product_id = prod.id
  ORDER BY prod.brand, prod.name, lp.retailer;
  `;
  return db.prepare(sql).all();
}

export function getPricingHistory(productId, days = 56) {
  return db
    .prepare(
      `SELECT retailer, price, stock, recorded_at
       FROM pricing_history
       WHERE product_id = ? AND recorded_at >= datetime('now', ?)
       ORDER BY recorded_at ASC`
    )
    .all(productId, `-${days} day`);
}

export function getSalesTrend(productId, weeks = 8) {
  return db
    .prepare(
      `SELECT week_start, units_sold, revenue
       FROM sales_trends
       WHERE product_id = ?
       ORDER BY week_start ASC
       LIMIT ?`
    )
    .all(productId, weeks);
}

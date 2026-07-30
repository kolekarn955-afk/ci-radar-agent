import db from './index.js';

// Wipe & reseed — idempotent for a prototype.
db.exec(`
DELETE FROM sales_trends;
DELETE FROM pricing_history;
DELETE FROM transcripts;
DELETE FROM reviews;
DELETE FROM products;
`);

// better-sqlite3 statements are objects, not functions — wrap them.
const stmts = {
  product:    db.prepare(`INSERT INTO products (id, brand, name, category, msrp, launched_at) VALUES (?, ?, ?, ?, ?, ?)`),
  review:     db.prepare(`INSERT INTO reviews (id, product_id, source, author, rating, text, sentiment, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`),
  transcript: db.prepare(`INSERT INTO transcripts (id, product_id, source, creator, url, excerpt, sentiment, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`),
  price:      db.prepare(`INSERT INTO pricing_history (id, product_id, retailer, price, stock, recorded_at) VALUES (?, ?, ?, ?, ?, ?)`),
  sales:      db.prepare(`INSERT INTO sales_trends (id, product_id, week_start, units_sold, revenue) VALUES (?, ?, ?, ?, ?)`)
};

const tx = db.transaction(() => {
  const products = [
    [1, 'Nimbus', 'Nimbus AirBuds Pro 3', 'earbuds', 199, '2025-09-12'],
    [2, 'Apex',   'Apex Pulse X1',         'earbuds', 179, '2025-07-04'],
    [3, 'Vortex', 'Vortex Wave Mini',      'earbuds', 149, '2024-11-22'],
    [4, 'Nimbus', 'Nimbus Watch Lite',     'smartwatch', 249, '2025-02-18'],
    [5, 'Orbit',  'Orbit Tempo 2',         'smartwatch', 229, '2025-05-09']
  ];
  for (const p of products) stmts.product.run(...p);

  const reviews = [
    [1, 2, 'amazon',  'ravi.k',     2, 'Battery dies in 3 hours. Total waste of money. Short battery life is a dealbreaker.', -0.78, '2026-07-12'],
    [2, 2, 'amazon',  'jenny.l',    1, 'Battery life is awful, lasts maybe 3 hours with ANC on.', -0.82, '2026-07-14'],
    [3, 2, 'amazon',  'matty.b',    3, 'Sound is great but the case is huge and battery is mediocre.', -0.21, '2026-07-15'],
    [4, 2, 'reddit',  'u/earguy',   2, 'ANC is fine. Battery life though… 3 hours. Come on.', -0.55, '2026-07-16'],
    [5, 2, 'youtube', 'TechTara',   2, 'If you care about battery life, skip the Apex Pulse X1. Truly short.', -0.69, '2026-07-18'],
    [6, 2, 'blog',    'soundreview.io', 3, 'Solid sound, weak battery, bulky case.', -0.30, '2026-07-19'],
    [7, 2, 'twitter', '@audioguy',  1, 'X1 battery is a joke, 3 hrs tops', -0.81, '2026-07-20'],
    [8, 3, 'amazon',  'kim.s',      2, 'Right earbud keeps disconnecting. Pairing is painful.', -0.74, '2026-07-11'],
    [9, 3, 'reddit',  'u/podcastjunkie', 1, 'Constant connection drops while walking. Unusable outdoors.', -0.88, '2026-07-12'],
    [10, 3, 'blog',   'gadgetweekly.com', 2, 'Build feels cheap and the Bluetooth drops often.', -0.65, '2026-07-13'],
    [11, 3, 'amazon', 'leo.r',      3, 'Cheap plastic, but sound is fine.', -0.25, '2026-07-15'],
    [12, 5, 'amazon', 'priya.n',    2, 'Heart rate sensor is wildly inaccurate during runs. Useless for training.', -0.71, '2026-07-10'],
    [13, 5, 'reddit', 'u/runner42', 2, 'Screen flickers in sunlight. Heart rate off by 15bpm.', -0.62, '2026-07-11'],
    [14, 5, 'youtube','FitWithRavi',1, 'The Tempo 2 heart rate sensor is basically a random number generator.', -0.85, '2026-07-13'],
    [15, 5, 'amazon', 'meera.p',    3, 'Battery is good. Heart rate is questionable.', -0.20, '2026-07-15'],
    [16, 1, 'amazon', 'happy.user', 5, 'Best earbuds I have owned. Battery is incredible.', 0.88, '2026-07-13'],
    [17, 1, 'amazon', 'ari.t',      4, 'Comfortable, great ANC, battery lasts a full work day.', 0.71, '2026-07-15'],
    [18, 1, 'reddit', 'u/audiophile', 5, 'Nimbus AirBuds Pro 3 destroyed my Apex X1 in every way.', 0.92, '2026-07-18'],
    [19, 4, 'amazon', 'dev.k',      4, 'Watch Lite is great for the price. Heart rate matches my chest strap.', 0.66, '2026-07-17'],
    [20, 4, 'amazon', 'tina.m',     3, 'Decent watch, wish the display was brighter outdoors.', -0.10, '2026-07-18']
  ];
  for (const r of reviews) stmts.review.run(...r);

  const transcripts = [
    [1, 2, 'youtube', 'TechTara',     'https://youtu.be/example1', 'Honestly the Apex Pulse X1 has a really short battery. Three hours with ANC. For $179 I expected more.', -0.72, '2026-07-18'],
    [2, 2, 'tiktok',  'gadget.grr',   'https://tiktok.com/@gadget.grr', 'Pulse X1 — sound 7/10, battery 2/10. Skip.', -0.68, '2026-07-19'],
    [3, 3, 'youtube', 'DailyPods',    'https://youtu.be/example2', 'The Vortex Wave Mini — connection drops in the first ten minutes. Pain.', -0.74, '2026-07-12'],
    [4, 5, 'youtube', 'FitWithRavi',  'https://youtu.be/example3', 'Orbit Tempo 2 heart rate was 20 bpm off compared to my Polar H10. Inaccurate sensor.', -0.80, '2026-07-13'],
    [5, 1, 'youtube', 'SoundBite',    'https://youtu.be/example4', 'Nimbus AirBuds Pro 3 — best battery in this price tier, easy.', 0.83, '2026-07-19']
  ];
  for (const t of transcripts) stmts.transcript.run(...t);

  // ---- pricing history (last 8 weeks) ----
  const retailers = ['Amazon', 'BestBuy', 'Flipkart', 'Walmart'];
  const today = new Date('2026-07-30');
  let pid = 100;
  for (const productId of [1, 2, 3, 4, 5]) {
    const msrp = db.prepare('SELECT msrp FROM products WHERE id=?').get(productId).msrp;
    for (let w = 7; w >= 0; w--) {
      const d = new Date(today);
      d.setDate(d.getDate() - w * 7);
      const iso = d.toISOString().slice(0, 10);
      retailers.forEach((r, ri) => {
        const variance = (Math.sin(productId * 1.7 + w + ri) + 1) * 0.08; // 0..0.16
        const promo = w === 0 && r === 'Amazon' ? 0.12 : 0;
        const price = +(msrp * (1 - variance - promo)).toFixed(2);
        const stock = 30 + Math.round((Math.cos(productId + w) + 1) * 40);
        pid += 1;
        stmts.price.run(pid, productId, r, price, stock, iso);
      });
    }
  }

  // ---- sales trends ----
  let sid = 500;
  for (const productId of [1, 2, 3, 4, 5]) {
    const msrp = db.prepare('SELECT msrp FROM products WHERE id=?').get(productId).msrp;
    for (let w = 7; w >= 0; w--) {
      const d = new Date(today);
      d.setDate(d.getDate() - w * 7);
      const iso = d.toISOString().slice(0, 10);
      const base = productId === 2 ? 800 - w * 70 : 1200 - w * 30;
      const units = Math.max(120, base + Math.round(Math.sin(productId + w) * 80));
      sid += 1;
      stmts.sales.run(sid, productId, iso, units, +(units * (msrp * 0.93)).toFixed(2));
    }
  }
});

tx();

const counts = {
  products:    db.prepare('SELECT COUNT(*) AS c FROM products').get().c,
  reviews:     db.prepare('SELECT COUNT(*) AS c FROM reviews').get().c,
  transcripts: db.prepare('SELECT COUNT(*) AS c FROM transcripts').get().c,
  pricing:     db.prepare('SELECT COUNT(*) AS c FROM pricing_history').get().c,
  sales:       db.prepare('SELECT COUNT(*) AS c FROM sales_trends').get().c
};
console.log('✅ Seeded:', counts);

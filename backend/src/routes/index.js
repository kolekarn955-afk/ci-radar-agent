import { Router } from 'express';
import * as scraper from '../services/scraper.js';
import * as pricing from '../services/pricing.js';
import * as gap from '../services/featureGap.js';
import * as dyn from '../services/dynamicPricing.js';
import * as chat from '../services/chatbot.js';
import db from '../db/index.js';

const r = Router();

r.get('/health', (_req, res) => {
  res.json({
    ok: true,
    time: new Date().toISOString(),
    provider: chat.currentProvider(),
    counts: {
      products: db.prepare('SELECT COUNT(*) AS c FROM products').get().c,
      reviews: db.prepare('SELECT COUNT(*) AS c FROM reviews').get().c,
      transcripts: db.prepare('SELECT COUNT(*) AS c FROM transcripts').get().c,
      pricing_rows: db.prepare('SELECT COUNT(*) AS c FROM pricing_history').get().c
    }
  });
});

// --- Feature 1: Scraper & Transcript Parser ---
r.get('/scraper/feed', (req, res) => {
  const { product_id, limit = 50 } = req.query;
  res.json(scraper.listRecent({ productId: product_id ? Number(product_id) : null, limit: Number(limit) }));
});

r.post('/scraper/ingest', (req, res) => {
  try {
    const out = scraper.ingestRaw(req.body);
    res.json({ ok: true, ingested: out });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
});

// --- Feature 2: Price & Inventory SQL Join ---
r.get('/pricing/overview', (_req, res) => {
  res.json(pricing.getLatestPricingWithInventory());
});

r.get('/pricing/history/:productId', (req, res) => {
  res.json(pricing.getPricingHistory(Number(req.params.productId), Number(req.query.days ?? 56)));
});

r.get('/pricing/sales/:productId', (req, res) => {
  res.json(pricing.getSalesTrend(Number(req.params.productId), Number(req.query.weeks ?? 8)));
});

// --- Feature 3: Feature-Gap Analyzer ---
r.get('/gaps', (req, res) => {
  const productId = req.query.product_id ? Number(req.query.product_id) : null;
  const windowDays = Number(req.query.window ?? 30);
  res.json(gap.analyzeGaps({ productId, windowDays }));
});

// --- Feature 4: Dynamic Pricing Recommendation Engine ---
r.get('/pricing/recommend', (req, res) => {
  const ourBrand = req.query.brand ?? 'Nimbus';
  res.json(dyn.recommend({ ourBrand }));
});

// --- Q&A chatbot (GitHub Models) ---
r.get('/chat/provider', (_req, res) => res.json(chat.currentProvider()));

r.post('/chat', async (req, res) => {
  try {
    const { question, history = [] } = req.body || {};
    if (!question || !question.trim()) {
      return res.status(400).json({ ok: false, error: 'question is required' });
    }
    const out = await chat.ask({ question: question.trim(), history });
    res.json({ ok: true, ...out });
  } catch (e) {
    console.error('[chat] error', e);
    res.status(500).json({ ok: false, error: e.message });
  }
});

export default r;

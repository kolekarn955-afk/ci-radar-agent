// Q&A chatbot — GitHub Models (default provider)
// Docs: https://github.com/marketplace/models
// We use the OpenAI-compatible endpoint exposed at models.inference.ai.azure.com
import OpenAI from 'openai';
import dotenv from 'dotenv';
import { getLatestPricingWithInventory } from './pricing.js';
import { analyzeGaps } from './featureGap.js';
import { recommend } from './dynamicPricing.js';
import db from '../db/index.js';

dotenv.config();

const GITHUB_MODELS_ENDPOINT =
  process.env.GITHUB_MODELS_ENDPOINT || 'https://models.inference.ai.azure.com';

function normalizeModel(model) {
  if (!model) return model;
  return model.replace(/^openai\//, '');
}

const DEFAULT_MODEL = normalizeModel(process.env.GITHUB_MODEL || 'gpt-4o-mini');

let cachedClient = null;
function getClient() {
  if (cachedClient) return cachedClient;
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  cachedClient = new OpenAI({
    baseURL: GITHUB_MODELS_ENDPOINT,
    apiKey: token
  });
  return cachedClient;
}

export function isConfigured() {
  return Boolean(process.env.GITHUB_TOKEN && process.env.GITHUB_TOKEN.length > 10);
}

export function currentProvider() {
  return {
    provider: 'github-models',
    model: DEFAULT_MODEL,
    endpoint: GITHUB_MODELS_ENDPOINT,
    configured: isConfigured()
  };
}

function buildContextSnapshot() {
  const pricing = getLatestPricingWithInventory();
  const gaps = analyzeGaps({ windowDays: 30 });
  const recs = recommend({ ourBrand: 'Nimbus' });
  const products = db.prepare('SELECT id, brand, name, category, msrp FROM products').all();
  return { pricing, gaps, recs, products };
}

function compactForPrompt(ctx) {
  return JSON.stringify(
    {
      products: ctx.products,
      pricing_today: ctx.pricing.map((p) => ({
        product_id: p.product_id,
        brand: p.brand,
        name: p.name,
        retailer: p.retailer,
        current_price: p.current_price,
        stock: p.stock,
        units_sold_last_week: p.units_sold,
        avg_sentiment_7d: p.avg_sentiment
      })),
      feature_gaps: ctx.gaps.slice(0, 6).map((g) => ({
        topic: g.topic,
        count: g.count,
        avg_sentiment: g.avg_sentiment,
        affected_brands: g.affected_brands
      })),
      pricing_recommendations: ctx.recs.slice(0, 5).map((r) => ({
        competitor: `${r.competitor.brand} ${r.competitor.name}`,
        action: r.action,
        reason: r.reason,
        suggested_delta_pct: r.suggested_delta_pct,
        promo: r.promo
      }))
    },
    null,
    2
  );
}

const SYSTEM_PROMPT = `You are "Radar", the E-Commerce Competitive Intelligence assistant.
You are precise, calm, and never invent numbers — you only use the JSON snapshot
provided in the user message. If the snapshot does not contain the answer, say so
and suggest what data to ingest next.

Tone: friendly, concise, no fluff. Format answers with short bullets when listing.`;

export async function ask({ question, history = [] }) {
  const client = getClient();
  const snapshot = compactForPrompt(buildContextSnapshot());

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.map((m) => ({ role: m.role, content: m.content })),
    {
      role: 'user',
      content:
        `Live radar snapshot (JSON):\n${snapshot}\n\n` +
        `Question: ${question}\n\n` +
        `Answer using ONLY the snapshot. Be concise. If a recommendation is asked for, ` +
        `tie it to the closest "pricing_recommendations" entry or call out that no ` +
        `signal exists yet.`
    }
  ];

  if (!client) {
    // Graceful fallback so the UI still works without a token.
    return {
      provider: 'fallback-no-token',
      model: DEFAULT_MODEL,
      answer:
        `⚠️ GITHUB_TOKEN is not set. The chatbot is running in offline mode.\n\n` +
        `Set GITHUB_TOKEN in backend/.env and restart to enable ${DEFAULT_MODEL} via GitHub Models.\n\n` +
        `Snapshot summary:\n` +
        `- Products tracked: ${db.prepare('SELECT COUNT(*) AS c FROM products').get().c}\n` +
        `- Feature gaps found: ${analyzeGaps({ windowDays: 30 }).length}\n` +
        `- Active pricing recommendations: ${recommend({ ourBrand: 'Nimbus' }).length}`
    };
  }

  const completion = await client.chat.completions.create({
    model: DEFAULT_MODEL,
    temperature: 0.3,
    max_tokens: 600,
    messages
  });

  return {
    provider: 'github-models',
    model: DEFAULT_MODEL,
    answer: completion.choices?.[0]?.message?.content?.trim() || '(empty response)'
  };
}

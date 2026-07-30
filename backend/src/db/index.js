import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.resolve(__dirname, '../../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'radar.db');
export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// ----- schema -----
db.exec(`
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  brand TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  msrp REAL NOT NULL,
  launched_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL,
  source TEXT NOT NULL,           -- amazon | youtube | blog | reddit | twitter
  author TEXT,
  rating INTEGER,                 -- 1..5
  text TEXT NOT NULL,
  sentiment REAL,                 -- -1..1
  created_at TEXT NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS transcripts (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL,
  source TEXT NOT NULL,           -- youtube | tiktok | podcast
  creator TEXT,
  url TEXT,
  excerpt TEXT NOT NULL,
  sentiment REAL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS pricing_history (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL,
  retailer TEXT NOT NULL,
  price REAL NOT NULL,
  stock INTEGER NOT NULL,
  recorded_at TEXT NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS sales_trends (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL,
  week_start TEXT NOT NULL,
  units_sold INTEGER NOT NULL,
  revenue REAL NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_transcripts_product ON transcripts(product_id);
CREATE INDEX IF NOT EXISTS idx_pricing_product ON pricing_history(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_product ON sales_trends(product_id);
`);

export default db;

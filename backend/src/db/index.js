import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../nichethreads.db');

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS designs (
    id TEXT PRIMARY KEY,
    niche TEXT,
    vibe TEXT,
    prompt TEXT,
    original_url TEXT,
    transparent_url TEXT,
    supabase_url TEXT,
    status TEXT DEFAULT 'pending',
    created_at TEXT
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    design_id TEXT,
    blueprint_id INTEGER,
    printify_product_id TEXT,
    printify_mockup_url TEXT,
    etsy_listing_id TEXT,
    shopify_product_id TEXT,
    title TEXT,
    description TEXT,
    price REAL,
    status TEXT DEFAULT 'draft',
    created_at TEXT,
    FOREIGN KEY(design_id) REFERENCES designs(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    source TEXT,
    source_order_id TEXT,
    customer_name TEXT,
    customer_email TEXT,
    shipping_address TEXT, -- JSON string
    line_items TEXT, -- JSON string
    printify_order_id TEXT,
    fulfillment_status TEXT DEFAULT 'pending',
    created_at TEXT
  );
`);

// Helper to get a setting (checks DB, falls back to environment variable, then defaultValue)
export function getSetting(key, defaultValue = '') {
  try {
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    if (row && row.value) {
      return row.value;
    }
    return process.env[key] || defaultValue;
  } catch (error) {
    console.error(`Error reading setting ${key}:`, error);
    return process.env[key] || defaultValue;
  }
}

// Helper to set a setting
export function setSetting(key, value) {
  try {
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(key, value);
    return true;
  } catch (error) {
    console.error(`Error writing setting ${key}:`, error);
    return false;
  }
}

export default db;

import db from './index.js';

// On first boot, populate the DB if it's empty so the UI has data to render.
export function seedIfEmpty() {
  const { c } = db.prepare('SELECT COUNT(*) AS c FROM products').get();
  if (c === 0) {
    // dynamic import so we can re-use the same seed file from CLI
    import('./seed.js')
      .then(() => console.log('🌱 Seeded empty database with demo data.'))
      .catch((e) => console.error('Seed failed:', e));
  } else {
    console.log(`📦 DB already populated (${c} products). Skipping seed.`);
  }
}

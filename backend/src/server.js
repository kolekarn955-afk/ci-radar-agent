import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import routes from './routes/index.js';
import { seedIfEmpty } from './db/seedIfEmpty.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.get('/', (_req, res) => res.json({ name: 'ci-radar-backend', see: '/api/health' }));
app.use('/api', routes);

const PORT = process.env.PORT || 5050;
seedIfEmpty();

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`\n🛰️  CI Radar backend listening on http://localhost:${PORT}`);
  console.log(`    Health:  http://localhost:${PORT}/api/health`);
  console.log(`    Chat:    POST http://localhost:${PORT}/api/chat  (GitHub Models)\n`);
});

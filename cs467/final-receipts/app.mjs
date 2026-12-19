// Setup reference: https://nextjs.org/docs/app/guides/custom-server
import express from 'express';
import next from 'next';
import { engine } from 'express-handlebars';
import { randomBytes } from 'node:crypto';
import { teamRoutes } from './teams.mjs';
import { api } from './api.mjs';
import { connectDB } from './db.mjs';

const dev = process.env.NODE_ENV !== 'production';
const port = Number(process.env.PORT) || 3000;
const pages = next({ dev });

const secret = process.env.SESSION_SECRET || (dev ? randomBytes(32).toString('hex') : '');
if (!secret) {
  console.error('Set SESSION_SECRET for production.');
  process.exit(1);
}

try {
  await connectDB();
  await pages.prepare();
  const app = express();
  app.disable('x-powered-by');
  if (process.env.RENDER === 'true') app.set('trust proxy', 1);
  app.engine('handlebars', engine());
  app.set('view engine', 'handlebars');
  app.use('/teams', teamRoutes(secret));
  app.use('/api', api);
  app.use((req, res) => pages.getRequestHandler()(req, res));
  app.listen(port, '0.0.0.0', () => {
    console.log(`Receipts is up on port ${port}`);
  });
} catch {
  console.error("Receipts did not start");
  process.exit(1);
}

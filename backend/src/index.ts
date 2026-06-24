import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import { companiesRouter } from './routes/companies.js';
import { compareRouter } from './routes/compare.js';
import { healthRouter } from './routes/health.js';
import { ingestRouter } from './routes/ingest.js';
import { metaRouter } from './routes/meta.js';
import { salariesRouter } from './routes/salaries.js';
import authRouter from './routes/auth.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: true }));
app.use(express.json({ limit: '2mb' }));

app.get('/', (_req, res) => {
  res.json({
    name: 'comp-intel-api',
    version: '0.1.0',
    endpoints: ['/health', '/meta', '/salaries', '/companies', '/compare', '/ingest', '/auth']
  });
});

app.use('/health', healthRouter);
app.use('/meta', metaRouter);
app.use('/salaries', salariesRouter);
app.use('/companies', companiesRouter);
app.use('/compare', compareRouter);
app.use('/ingest', ingestRouter);
app.use('/auth', authRouter);

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});

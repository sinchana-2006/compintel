import { Router } from 'express';

import { prisma } from '../prisma.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  try {
    const count = await prisma.compensationEntry.count();
    res.json({ ok: true, db: 'connected', entries: count });
  } catch {
    res.status(503).json({ ok: false, db: 'disconnected' });
  }
});


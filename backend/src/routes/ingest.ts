import { Router } from 'express';
import { z } from 'zod';

import { CompensationIngestSchema } from '../schemas/compensation.js';
import { ingestCompensation } from '../services/ingestService.js';

export const ingestRouter = Router();

const BatchIngestSchema = z.object({
  entries: z.array(CompensationIngestSchema).min(1).max(200)
});

ingestRouter.post('/', async (req, res) => {
  const parsed = CompensationIngestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: { message: 'Invalid payload', issues: parsed.error.issues }
    });
  }

  try {
    const result = await ingestCompensation(parsed.data);
    return res.status(result.status === 'created' ? 201 : 200).json({
      ok: true,
      status: result.status,
      entry: result.entry
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: { message: err instanceof Error ? err.message : 'Ingestion failed' }
    });
  }
});

ingestRouter.post('/batch', async (req, res) => {
  const parsed = BatchIngestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: { message: 'Invalid batch payload', issues: parsed.error.issues }
    });
  }

  const results = [];
  for (const entry of parsed.data.entries) {
    try {
      results.push(await ingestCompensation(entry));
    } catch (err) {
      results.push({
        status: 'error' as const,
        error: err instanceof Error ? err.message : 'Failed'
      });
    }
  }

  const created = results.filter((r) => r.status === 'created').length;
  const duplicates = results.filter((r) => r.status === 'duplicate').length;
  const errors = results.filter((r) => 'error' in r).length;

  return res.json({ ok: true, summary: { created, duplicates, errors }, results });
});

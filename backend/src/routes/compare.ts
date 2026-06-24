import { Router } from 'express';

import { compBreakdown } from '../lib/compensation.js';
import { prisma } from '../prisma.js';
import { CompareSchema } from '../schemas/compensation.js';

export const compareRouter = Router();

compareRouter.post('/', async (req, res) => {
  const parsed = CompareSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: { message: 'Select 2–6 entries to compare', issues: parsed.error.issues }
    });
  }

  const entries = await prisma.compensationEntry.findMany({
    where: { id: { in: parsed.data.entryIds } },
    include: { company: true }
  });

  if (entries.length < 2) {
    return res.status(404).json({ ok: false, error: { message: 'Not enough valid entries found' } });
  }

  const rows = entries.map((e) => ({
    id: e.id,
    label: `${e.company.name} · ${e.level} · ${e.location}`,
    company: { name: e.company.name, slug: e.company.slug },
    role: e.role,
    level: e.level,
    location: e.location,
    compensationStructure: e.compensationStructure,
    ...compBreakdown(e.baseSalary, e.bonus, e.stock),
    currency: e.currency
  }));

  const maxTotal = Math.max(...rows.map((r) => r.totalComp));
  const minTotal = Math.min(...rows.map((r) => r.totalComp));
  const delta = maxTotal - minTotal;
  const deltaPct = minTotal > 0 ? Math.round((delta / minTotal) * 100) : 0;

  const ranked = [...rows].sort((a, b) => b.totalComp - a.totalComp);

  return res.json({
    ok: true,
    data: {
      entries: ranked,
      summary: {
        maxTotal,
        minTotal,
        delta,
        deltaPct,
        highest: ranked[0],
        lowest: ranked[ranked.length - 1]
      },
      insight:
        deltaPct > 0
          ? `Top offer is ${deltaPct}% higher than the lowest — level and location drive most of the spread.`
          : 'Selected entries have identical total compensation.'
    }
  });
});

compareRouter.get('/by-level', async (req, res) => {
  const level = String(req.query.level ?? '').toUpperCase();
  const location = req.query.location ? String(req.query.location) : undefined;

  if (!level) {
    return res.status(400).json({ ok: false, error: { message: 'level query param required' } });
  }

  const entries = await prisma.compensationEntry.findMany({
    where: {
      level,
      ...(location ? { location: { contains: location } } : {})
    },
    include: { company: true },
    orderBy: { totalComp: 'desc' },
    take: 20
  });

  const rows = entries.map((e) => ({
    id: e.id,
    company: e.company.name,
    slug: e.company.slug,
    role: e.role,
    level: e.level,
    location: e.location,
    ...compBreakdown(e.baseSalary, e.bonus, e.stock)
  }));

  return res.json({ ok: true, data: rows });
});

import { Router } from 'express';

import { compBreakdown, median } from '../lib/compensation.js';
import { prisma } from '../prisma.js';

export const companiesRouter = Router();

companiesRouter.get('/', async (_req, res) => {
  const companies = await prisma.company.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { compensationEntries: true } },
      compensationEntries: { select: { totalComp: true } }
    }
  });

  const data = companies.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    entryCount: c._count.compensationEntries,
    medianTotal: median(c.compensationEntries.map((e) => e.totalComp))
  }));

  return res.json({ ok: true, data });
});

companiesRouter.get('/:slug', async (req, res) => {
  const company = await prisma.company.findUnique({
    where: { slug: req.params.slug },
    include: {
      compensationEntries: { include: { company: true }, orderBy: { totalComp: 'desc' } }
    }
  });

  if (!company) {
    return res.status(404).json({ ok: false, error: { message: 'Company not found' } });
  }

  const byLevel = new Map<string, { count: number; totals: number[]; base: number[]; bonus: number[]; stock: number[] }>();

  for (const e of company.compensationEntries) {
    const bucket = byLevel.get(e.level) ?? { count: 0, totals: [], base: [], bonus: [], stock: [] };
    bucket.count += 1;
    bucket.totals.push(e.totalComp);
    bucket.base.push(e.baseSalary);
    bucket.bonus.push(e.bonus);
    bucket.stock.push(e.stock);
    byLevel.set(e.level, bucket);
  }

  const levelStats = [...byLevel.entries()]
    .map(([level, b]) => ({
      level,
      count: b.count,
      medianTotal: median(b.totals),
      medianBase: median(b.base),
      medianBonus: median(b.bonus),
      medianStock: median(b.stock),
      avgStructure: compBreakdown(
        Math.round(b.base.reduce((a, v) => a + v, 0) / b.count),
        Math.round(b.bonus.reduce((a, v) => a + v, 0) / b.count),
        Math.round(b.stock.reduce((a, v) => a + v, 0) / b.count)
      )
    }))
    .sort((a, b) => (b.medianTotal ?? 0) - (a.medianTotal ?? 0));

  const locations = [...new Set(company.compensationEntries.map((e) => e.location))].sort();
  const roles = [...new Set(company.compensationEntries.map((e) => e.role))].sort();

  return res.json({
    ok: true,
    data: {
      id: company.id,
      name: company.name,
      slug: company.slug,
      entryCount: company.compensationEntries.length,
      medianTotal: median(company.compensationEntries.map((e) => e.totalComp)),
      locations,
      roles,
      levelStats,
      entries: company.compensationEntries.map((e) => ({
        id: e.id,
        role: e.role,
        level: e.level,
        location: e.location,
        compensationStructure: e.compensationStructure,
        ...compBreakdown(e.baseSalary, e.bonus, e.stock),
        currency: e.currency,
        source: e.source
      }))
    }
  });
});

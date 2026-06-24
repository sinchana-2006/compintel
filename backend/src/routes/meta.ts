import { Router } from 'express';

import { prisma } from '../prisma.js';

export const metaRouter = Router();

metaRouter.get('/filters', async (_req, res) => {
  const [levels, locations, roles, structures, companies] = await Promise.all([
    prisma.compensationEntry.findMany({ distinct: ['level'], select: { level: true }, orderBy: { level: 'asc' } }),
    prisma.compensationEntry.findMany({ distinct: ['location'], select: { location: true }, orderBy: { location: 'asc' } }),
    prisma.compensationEntry.findMany({ distinct: ['role'], select: { role: true }, orderBy: { role: 'asc' } }),
    prisma.compensationEntry.findMany({
      distinct: ['compensationStructure'],
      select: { compensationStructure: true },
      orderBy: { compensationStructure: 'asc' }
    }),
    prisma.company.findMany({ select: { name: true, slug: true }, orderBy: { name: 'asc' } })
  ]);

  return res.json({
    ok: true,
    data: {
      levels: levels.map((l) => l.level),
      locations: locations.map((l) => l.location),
      roles: roles.map((r) => r.role),
      structures: structures.map((s) => s.compensationStructure),
      companies
    }
  });
});

metaRouter.get('/stats', async (_req, res) => {
  const [entryCount, companyCount, agg] = await Promise.all([
    prisma.compensationEntry.count(),
    prisma.company.count(),
    prisma.compensationEntry.aggregate({ _avg: { totalComp: true }, _max: { totalComp: true }, _min: { totalComp: true } })
  ]);

  return res.json({
    ok: true,
    data: {
      entryCount,
      companyCount,
      avgTotal: Math.round(agg._avg.totalComp ?? 0),
      maxTotal: agg._max.totalComp ?? 0,
      minTotal: agg._min.totalComp ?? 0
    }
  });
});

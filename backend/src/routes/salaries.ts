import { Router } from 'express';
import { Prisma } from '@prisma/client';

import { compBreakdown, median, percentile } from '../lib/compensation.js';
import { prisma } from '../prisma.js';
import { SalaryQuerySchema } from '../schemas/compensation.js';

export const salariesRouter = Router();

function formatRow(entry: {
  id: string;
  role: string;
  level: string;
  location: string;
  compensationStructure: string;
  baseSalary: number;
  bonus: number;
  stock: number;
  totalComp: number;
  currency: string;
  source: string;
  company: { id: string; name: string; slug: string };
}) {
  return {
    id: entry.id,
    company: entry.company,
    role: entry.role,
    level: entry.level,
    location: entry.location,
    compensationStructure: entry.compensationStructure,
    ...compBreakdown(entry.baseSalary, entry.bonus, entry.stock),
    currency: entry.currency,
    source: entry.source
  };
}

salariesRouter.get('/', async (req, res) => {
  const parsed = SalaryQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: { message: 'Invalid query', issues: parsed.error.issues }
    });
  }

  const q = parsed.data;
  const where: Prisma.CompensationEntryWhereInput = {};

  if (q.q) {
    where.OR = [
      { role: { contains: q.q } },
      { level: { contains: q.q } },
      { location: { contains: q.q } },
      { company: { name: { contains: q.q } } }
    ];
  }
  if (q.company) where.company = { slug: q.company };
  if (q.role) where.role = { contains: q.role };
  if (q.level) where.level = q.level.toUpperCase();
  if (q.location) where.location = { contains: q.location };
  if (q.structure) where.compensationStructure = { contains: q.structure };
  if (q.minTotal !== undefined || q.maxTotal !== undefined) {
    where.totalComp = {};
    if (q.minTotal !== undefined) where.totalComp.gte = q.minTotal;
    if (q.maxTotal !== undefined) where.totalComp.lte = q.maxTotal;
  }

  const orderBy: Prisma.CompensationEntryOrderByWithRelationInput =
    q.sortBy === 'company'
      ? { company: { name: q.sortDir } }
      : { [q.sortBy]: q.sortDir };

  const skip = (q.page - 1) * q.pageSize;

  const [total, entries, totals] = await Promise.all([
    prisma.compensationEntry.count({ where }),
    prisma.compensationEntry.findMany({
      where,
      include: { company: true },
      orderBy,
      skip,
      take: q.pageSize
    }),
    prisma.compensationEntry.findMany({ where, select: { totalComp: true } })
  ]);

  const totalComps = totals.map((t) => t.totalComp);

  return res.json({
    ok: true,
    data: entries.map(formatRow),
    pagination: {
      page: q.page,
      pageSize: q.pageSize,
      total,
      totalPages: Math.ceil(total / q.pageSize)
    },
    stats: {
      count: totalComps.length,
      medianTotal: median(totalComps),
      p25: percentile(totalComps, 25),
      p75: percentile(totalComps, 75)
    }
  });
});

salariesRouter.get('/:id', async (req, res) => {
  const entry = await prisma.compensationEntry.findUnique({
    where: { id: req.params.id },
    include: { company: true }
  });
  if (!entry) {
    return res.status(404).json({ ok: false, error: { message: 'Entry not found' } });
  }
  return res.json({ ok: true, data: formatRow(entry) });
});

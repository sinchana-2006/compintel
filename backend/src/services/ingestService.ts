import { Prisma } from '@prisma/client';

import { calculateTotalComp, defaultCompFields } from '../lib/compensation.js';
import {
  companySlug,
  normalizeCompanyName,
  normalizeLevel,
  normalizeLocation,
  normalizeRole
} from '../lib/normalize.js';
import { prisma } from '../prisma.js';
import type { CompensationIngest } from '../schemas/compensation.js';

export type IngestResult =
  | { status: 'created'; entry: Awaited<ReturnType<typeof formatEntry>> }
  | { status: 'duplicate'; entry: Awaited<ReturnType<typeof formatEntry>> };

async function formatEntry(id: string) {
  const entry = await prisma.compensationEntry.findUnique({
    where: { id },
    include: { company: true }
  });
  if (!entry) throw new Error('Entry not found after write');
  return {
    id: entry.id,
    company: { id: entry.company.id, name: entry.company.name, slug: entry.company.slug },
    role: entry.role,
    level: entry.level,
    location: entry.location,
    compensationStructure: entry.compensationStructure,
    baseSalary: entry.baseSalary,
    bonus: entry.bonus,
    stock: entry.stock,
    totalComp: entry.totalComp,
    currency: entry.currency,
    source: entry.source
  };
}

export async function ingestCompensation(data: CompensationIngest): Promise<IngestResult> {
  const { bonus, stock } = defaultCompFields(data.bonus, data.stock);
  const normalized = {
    companyName: normalizeCompanyName(data.companyName),
    role: normalizeRole(data.role),
    level: normalizeLevel(data.level),
    location: normalizeLocation(data.location),
    compensationStructure: data.compensationStructure.trim(),
    baseSalary: data.baseSalary,
    bonus,
    stock,
    currency: data.currency ?? 'USD',
    source: data.source ?? 'levels.fyi',
    totalComp: calculateTotalComp(data.baseSalary, bonus, stock)
  };

  const slug = companySlug(normalized.companyName);

  const company = await prisma.company.upsert({
    where: { name: normalized.companyName },
    create: { name: normalized.companyName, slug },
    update: {}
  });

  try {
    const entry = await prisma.compensationEntry.create({
      data: {
        companyId: company.id,
        role: normalized.role,
        level: normalized.level,
        location: normalized.location,
        compensationStructure: normalized.compensationStructure,
        baseSalary: normalized.baseSalary,
        bonus: normalized.bonus,
        stock: normalized.stock,
        totalComp: normalized.totalComp,
        currency: normalized.currency,
        source: normalized.source
      }
    });
    return { status: 'created', entry: await formatEntry(entry.id) };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      const existing = await prisma.compensationEntry.findFirst({
        where: {
          companyId: company.id,
          role: normalized.role,
          level: normalized.level,
          location: normalized.location,
          compensationStructure: normalized.compensationStructure,
          baseSalary: normalized.baseSalary,
          bonus: normalized.bonus,
          stock: normalized.stock
        }
      });
      if (!existing) throw err;
      return { status: 'duplicate', entry: await formatEntry(existing.id) };
    }
    throw err;
  }
}

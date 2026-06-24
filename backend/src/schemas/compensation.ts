import { z } from 'zod';

export const CompensationIngestSchema = z.object({
  companyName: z.string().min(1).max(200),
  role: z.string().min(1).max(200),
  level: z.string().min(1).max(50),
  location: z.string().min(1).max(200),
  compensationStructure: z.string().min(1).max(100),
  baseSalary: z.number().int().positive(),
  bonus: z.number().int().nonnegative().optional().default(0),
  stock: z.number().int().nonnegative().optional().default(0),
  currency: z.string().default('USD').optional(),
  source: z.string().default('levels.fyi').optional()
});

export const SalaryQuerySchema = z.object({
  q: z.string().optional(),
  company: z.string().optional(),
  role: z.string().optional(),
  level: z.string().optional(),
  location: z.string().optional(),
  structure: z.string().optional(),
  minTotal: z.coerce.number().int().nonnegative().optional(),
  maxTotal: z.coerce.number().int().nonnegative().optional(),
  sortBy: z.enum(['totalComp', 'baseSalary', 'bonus', 'stock', 'level', 'company', 'location']).default('totalComp'),
  sortDir: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25)
});

export const CompareSchema = z.object({
  entryIds: z.array(z.string().min(1)).min(2).max(6)
});

export type CompensationIngest = z.infer<typeof CompensationIngestSchema>;
export type SalaryQuery = z.infer<typeof SalaryQuerySchema>;

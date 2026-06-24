import { PrismaClient } from '@prisma/client';

import { calculateTotalComp } from '../src/lib/compensation.js';
import { companySlug, normalizeCompanyName, normalizeLevel, normalizeLocation, normalizeRole } from '../src/lib/normalize.js';

const prisma = new PrismaClient();

type SeedRow = {
  company: string;
  role: string;
  level: string;
  location: string;
  structure: string;
  base: number;
  bonus?: number;
  stock?: number;
  source?: string;
};

const SEED: SeedRow[] = [
  // Google
  { company: 'Google LLC', role: 'Software Engineer', level: 'L3', location: 'Bangalore', structure: 'Base + Bonus + RSU', base: 3200000, bonus: 400000, stock: 800000, source: 'levels.fyi' },
  { company: 'Google', role: 'Software Engineer', level: 'L4', location: 'Bangalore', structure: 'Base + Bonus + RSU', base: 4800000, bonus: 600000, stock: 1800000 },
  { company: 'Google', role: 'Software Engineer', level: 'L5', location: 'Bangalore', structure: 'Base + Bonus + RSU', base: 7200000, bonus: 900000, stock: 3600000 },
  { company: 'Google', role: 'Software Engineer', level: 'L4', location: 'San Francisco Bay Area', structure: 'Base + Bonus + RSU', base: 185000, bonus: 28000, stock: 95000, source: 'levels.fyi' },
  { company: 'Google', role: 'Software Engineer', level: 'L5', location: 'San Francisco Bay Area', structure: 'Base + Bonus + RSU', base: 225000, bonus: 42000, stock: 165000 },
  { company: 'Google', role: 'Product Manager', level: 'L5', location: 'New York', structure: 'Base + Bonus + RSU', base: 210000, bonus: 38000, stock: 140000 },
  // Meta
  { company: 'Meta Platforms', role: 'Software Engineer', level: 'E4', location: 'Menlo Park', structure: 'Base + Bonus + RSU', base: 195000, bonus: 32000, stock: 110000 },
  { company: 'Meta', role: 'Software Engineer', level: 'E5', location: 'Menlo Park', structure: 'Base + Bonus + RSU', base: 245000, bonus: 48000, stock: 195000 },
  { company: 'Meta', role: 'Software Engineer', level: 'E4', location: 'Bangalore', structure: 'Base + Bonus + RSU', base: 4500000, bonus: 550000, stock: 1600000 },
  { company: 'Meta', role: 'Software Engineer', level: 'E5', location: 'Bangalore', structure: 'Base + Bonus + RSU', base: 6800000, bonus: 800000, stock: 3200000 },
  // Amazon
  { company: 'Amazon.com', role: 'Software Engineer', level: 'SDE I', location: 'Seattle', structure: 'Base + Bonus + RSU', base: 135000, bonus: 12000, stock: 45000 },
  { company: 'Amazon', role: 'Software Engineer', level: 'SDE II', location: 'Seattle', structure: 'Base + Bonus + RSU', base: 168000, bonus: 18000, stock: 72000 },
  { company: 'Amazon', role: 'Software Engineer', level: 'SDE II', location: 'Bangalore', structure: 'Base + Bonus + RSU', base: 3800000, bonus: 350000, stock: 900000 },
  { company: 'Amazon', role: 'Software Engineer', level: 'SDE III', location: 'Bangalore', structure: 'Base + Bonus + RSU', base: 5500000, bonus: 500000, stock: 1800000 },
  // Microsoft
  { company: 'Microsoft Corporation', role: 'Software Engineer', level: '63', location: 'Redmond', structure: 'Base + Bonus + RSU', base: 175000, bonus: 22000, stock: 85000 },
  { company: 'Microsoft', role: 'Software Engineer', level: '64', location: 'Redmond', structure: 'Base + Bonus + RSU', base: 205000, bonus: 32000, stock: 120000 },
  { company: 'Microsoft', role: 'Software Engineer', level: '63', location: 'Hyderabad', structure: 'Base + Bonus + RSU', base: 4200000, bonus: 450000, stock: 1100000 },
  { company: 'Microsoft', role: 'Software Engineer', level: '65', location: 'Hyderabad', structure: 'Base + Bonus + RSU', base: 5800000, bonus: 650000, stock: 2200000 },
  // Apple
  { company: 'Apple Inc', role: 'Software Engineer', level: 'ICT3', location: 'Cupertino', structure: 'Base + Bonus + RSU', base: 165000, bonus: 18000, stock: 75000 },
  { company: 'Apple', role: 'Software Engineer', level: 'ICT4', location: 'Cupertino', structure: 'Base + Bonus + RSU', base: 198000, bonus: 25000, stock: 115000 },
  { company: 'Apple', role: 'Software Engineer', level: 'ICT4', location: 'Bangalore', structure: 'Base + Bonus + RSU', base: 4600000, bonus: 400000, stock: 1400000 },
  // Netflix
  { company: 'Netflix', role: 'Software Engineer', level: 'Senior', location: 'Los Gatos', structure: 'Cash-heavy (no RSU)', base: 450000, bonus: 0, stock: 0 },
  { company: 'Netflix', role: 'Software Engineer', level: 'Staff', location: 'Los Gatos', structure: 'Cash-heavy (no RSU)', base: 620000, bonus: 0, stock: 0 },
  // Indian product cos
  { company: 'Flipkart', role: 'Software Engineer', level: 'SDE II', location: 'Bangalore', structure: 'CTC (Base + Variable + ESOP)', base: 2800000, bonus: 350000, stock: 450000, source: 'ambitionbox' },
  { company: 'Flipkart', role: 'Software Engineer', level: 'SDE III', location: 'Bangalore', structure: 'CTC (Base + Variable + ESOP)', base: 4200000, bonus: 500000, stock: 800000 },
  { company: 'Razorpay', role: 'Software Engineer', level: 'L2', location: 'Bangalore', structure: 'CTC (Base + Variable + ESOP)', base: 3200000, bonus: 300000, stock: 600000, source: 'ambitionbox' },
  { company: 'Razorpay', role: 'Software Engineer', level: 'L3', location: 'Bangalore', structure: 'CTC (Base + Variable + ESOP)', base: 4800000, bonus: 450000, stock: 1100000 },
  { company: 'Swiggy', role: 'Software Engineer', level: 'SDE II', location: 'Bangalore', structure: 'CTC (Base + Variable + ESOP)', base: 2600000, bonus: 280000, stock: 380000 },
  { company: 'PhonePe', role: 'Software Engineer', level: 'SDE II', location: 'Bangalore', structure: 'CTC (Base + Variable + ESOP)', base: 3400000, bonus: 380000, stock: 520000 },
  { company: 'PhonePe', role: 'Software Engineer', level: 'SDE III', location: 'Bangalore', structure: 'CTC (Base + Variable + ESOP)', base: 5100000, bonus: 550000, stock: 950000 },
  // More US diversity
  { company: 'Stripe', role: 'Software Engineer', level: 'L2', location: 'San Francisco', structure: 'Base + Bonus + RSU', base: 195000, bonus: 25000, stock: 130000 },
  { company: 'Stripe', role: 'Software Engineer', level: 'L3', location: 'San Francisco', structure: 'Base + Bonus + RSU', base: 245000, bonus: 35000, stock: 210000 },
  { company: 'Databricks', role: 'Software Engineer', level: 'L4', location: 'San Francisco', structure: 'Base + Bonus + RSU', base: 210000, bonus: 30000, stock: 175000 },
  { company: 'Uber', role: 'Software Engineer', level: 'L4', location: 'San Francisco', structure: 'Base + Bonus + RSU', base: 188000, bonus: 24000, stock: 98000 },
  { company: 'Uber', role: 'Software Engineer', level: 'L5', location: 'San Francisco', structure: 'Base + Bonus + RSU', base: 228000, bonus: 38000, stock: 155000 },
  { company: 'Airbnb', role: 'Software Engineer', level: 'G9', location: 'San Francisco', structure: 'Base + Bonus + RSU', base: 198000, bonus: 28000, stock: 125000 },
  { company: 'Coinbase', role: 'Software Engineer', level: 'IC4', location: 'Remote US', structure: 'Base + Bonus + RSU', base: 205000, bonus: 32000, stock: 145000 },
  // Design / PM
  { company: 'Google', role: 'Product Designer', level: 'L4', location: 'San Francisco Bay Area', structure: 'Base + Bonus + RSU', base: 175000, bonus: 22000, stock: 85000 },
  { company: 'Meta', role: 'Product Manager', level: 'IC4', location: 'Menlo Park', structure: 'Base + Bonus + RSU', base: 198000, bonus: 35000, stock: 105000 },
  { company: 'Google', role: 'Data Scientist', level: 'L4', location: 'Bangalore', structure: 'Base + Bonus + RSU', base: 4200000, bonus: 480000, stock: 1200000 }
];

async function main() {
  console.log('Seeding compensation intelligence database…');

  for (const row of SEED) {
    const name = normalizeCompanyName(row.company);
    const slug = companySlug(name);
    const bonus = row.bonus ?? 0;
    const stock = row.stock ?? 0;

    const company = await prisma.company.upsert({
      where: { name },
      create: { name, slug },
      update: {}
    });

    const data = {
      companyId: company.id,
      role: normalizeRole(row.role),
      level: normalizeLevel(row.level),
      location: normalizeLocation(row.location),
      compensationStructure: row.structure,
      baseSalary: row.base,
      bonus,
      stock,
      totalComp: calculateTotalComp(row.base, bonus, stock),
      currency: row.base > 500000 ? 'INR' : 'USD',
      source: row.source ?? 'levels.fyi'
    };

    await prisma.compensationEntry.upsert({
      where: {
        companyId_role_level_location_compensationStructure_baseSalary_bonus_stock: {
          companyId: company.id,
          role: data.role,
          level: data.level,
          location: data.location,
          compensationStructure: data.compensationStructure,
          baseSalary: data.baseSalary,
          bonus: data.bonus,
          stock: data.stock
        }
      },
      create: data,
      update: data
    });
  }

  const counts = await Promise.all([
    prisma.company.count(),
    prisma.compensationEntry.count()
  ]);
  console.log(`Done — ${counts[0]} companies, ${counts[1]} compensation entries.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

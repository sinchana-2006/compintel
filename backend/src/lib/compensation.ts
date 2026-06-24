export function calculateTotalComp(baseSalary: number, bonus = 0, stock = 0): number {
  return baseSalary + bonus + stock;
}

export function defaultCompFields(bonus?: number, stock?: number) {
  return {
    bonus: bonus ?? 0,
    stock: stock ?? 0
  };
}

export type CompBreakdown = {
  baseSalary: number;
  bonus: number;
  stock: number;
  totalComp: number;
  basePct: number;
  bonusPct: number;
  stockPct: number;
};

export function compBreakdown(baseSalary: number, bonus: number, stock: number): CompBreakdown {
  const totalComp = calculateTotalComp(baseSalary, bonus, stock);
  if (totalComp === 0) {
    return { baseSalary, bonus, stock, totalComp, basePct: 0, bonusPct: 0, stockPct: 0 };
  }
  return {
    baseSalary,
    bonus,
    stock,
    totalComp,
    basePct: Math.round((baseSalary / totalComp) * 100),
    bonusPct: Math.round((bonus / totalComp) * 100),
    stockPct: Math.round((stock / totalComp) * 100)
  };
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export function percentile(values: number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(idx, sorted.length - 1))];
}

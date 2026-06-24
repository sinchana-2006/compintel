export function formatMoney(amount: number, currency = 'USD'): string {
  if (currency === 'INR') {
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    return `₹${amount.toLocaleString('en-IN')}`;
  }
  if (amount >= 1000) return `$${Math.round(amount / 1000)}k`;
  return `$${amount.toLocaleString('en-US')}`;
}

export function formatFullMoney(amount: number, currency = 'USD'): string {
  if (currency === 'INR') return `₹${amount.toLocaleString('en-IN')}`;
  return `$${amount.toLocaleString('en-US')}`;
}

export function levelColor(level: string): string {
  const n = level.match(/\d+/)?.[0];
  if (!n) return 'var(--accent)';
  const v = Number(n);
  if (v <= 3) return '#6366f1';
  if (v <= 5) return '#8b5cf6';
  return '#d946ef';
}

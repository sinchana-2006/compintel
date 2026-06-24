const COMPANY_ALIASES: Record<string, string> = {
  'google llc': 'Google',
  'alphabet inc': 'Google',
  'meta platforms': 'Meta',
  'facebook inc': 'Meta',
  'amazon.com': 'Amazon',
  'amazon web services': 'Amazon',
  'microsoft corporation': 'Microsoft',
  'apple inc': 'Apple',
  'netflix inc': 'Netflix',
  'flipkart internet': 'Flipkart',
  'walmart global tech': 'Walmart Global Tech'
};

const SUFFIXES = /\b(inc\.?|llc\.?|ltd\.?|corp\.?|corporation|pvt\.?\s*ltd\.?|private limited)\b/gi;

export function normalizeCompanyName(raw: string): string {
  let name = raw.trim().replace(SUFFIXES, '').replace(/\s+/g, ' ').trim();
  const key = name.toLowerCase();
  if (COMPANY_ALIASES[key]) return COMPANY_ALIASES[key];
  return name
    .split(' ')
    .map((w) => (w.length <= 3 ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join(' ');
}

export function companySlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function normalizeLevel(level: string): string {
  return level.trim().toUpperCase();
}

export function normalizeLocation(location: string): string {
  return location
    .trim()
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
    .join(', ');
}

export function normalizeRole(role: string): string {
  const trimmed = role.trim();
  const map: Record<string, string> = {
    swe: 'Software Engineer',
    'software dev': 'Software Engineer',
    'software developer': 'Software Engineer',
    pm: 'Product Manager',
    'product mgr': 'Product Manager'
  };
  return map[trimmed.toLowerCase()] ?? trimmed;
}

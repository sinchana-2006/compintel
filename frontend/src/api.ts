const BASE = import.meta.env.VITE_API_URL || '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`${BASE}${path}`, init);
  const json = await r.json();
  if (!r.ok || json.ok === false) {
    throw new Error(json.error?.message ?? `Request failed: ${r.status}`);
  }
  return json;
}

export type CompRow = {
  id: string;
  company: { id: string; name: string; slug: string };
  role: string;
  level: string;
  location: string;
  compensationStructure: string;
  baseSalary: number;
  bonus: number;
  stock: number;
  totalComp: number;
  basePct: number;
  bonusPct: number;
  stockPct: number;
  currency: string;
  source: string;
};

export type SalariesResponse = {
  ok: true;
  data: CompRow[];
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
  stats: { count: number; medianTotal: number | null; p25: number | null; p75: number | null };
};

export type FilterOptions = {
  levels: string[];
  locations: string[];
  roles: string[];
  structures: string[];
  companies: { name: string; slug: string }[];
};

export type CompanySummary = {
  id: string;
  name: string;
  slug: string;
  entryCount: number;
  medianTotal: number | null;
};

export type CompanyDetail = {
  id: string;
  name: string;
  slug: string;
  entryCount: number;
  medianTotal: number | null;
  locations: string[];
  roles: string[];
  levelStats: {
    level: string;
    count: number;
    medianTotal: number | null;
    medianBase: number | null;
    medianBonus: number | null;
    medianStock: number | null;
    avgStructure: { basePct: number; bonusPct: number; stockPct: number };
  }[];
  entries: CompRow[];
};

export type CompareEntry = CompRow & { label: string };

export type CompareResult = {
  entries: CompareEntry[];
  summary: {
    maxTotal: number;
    minTotal: number;
    delta: number;
    deltaPct: number;
    highest: CompareEntry;
    lowest: CompareEntry;
  };
  insight: string;
};

export type PlatformStats = {
  entryCount: number;
  companyCount: number;
  avgTotal: number;
  maxTotal: number;
  minTotal: number;
};

export function fetchStats(): Promise<PlatformStats> {
  return request<{ ok: true; data: PlatformStats }>('/meta/stats').then((r) => r.data);
}

export function fetchFilters(): Promise<FilterOptions> {
  return request<{ ok: true; data: FilterOptions }>('/meta/filters').then((r) => r.data);
}

export function fetchSalaries(params: Record<string, string | number | undefined>): Promise<SalariesResponse> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') qs.set(k, String(v));
  }
  return request<SalariesResponse>(`/salaries?${qs}`);
}

export function fetchCompanies(): Promise<CompanySummary[]> {
  return request<{ ok: true; data: CompanySummary[] }>('/companies').then((r) => r.data);
}

export function fetchCompany(slug: string): Promise<CompanyDetail> {
  return request<{ ok: true; data: CompanyDetail }>(`/companies/${slug}`).then((r) => r.data);
}

export function compareEntries(entryIds: string[]): Promise<CompareResult> {
  return request<{ ok: true; data: CompareResult }>('/compare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ entryIds })
  }).then((r) => r.data);
}

export function fetchHealth(): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>('/health');
}

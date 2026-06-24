import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { fetchSalaries, fetchFilters, fetchStats, type CompRow, type FilterOptions } from '../api';
import { SalaryTable } from '../components/SalaryTable';
import { SkeletonCard, SkeletonRow } from '../components/Skeleton';
import { formatMoney } from '../utils';

type SortKey = 'totalComp' | 'baseSalary' | 'bonus' | 'stock' | 'level' | 'company' | 'location';

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<FilterOptions | null>(null);
  const [stats, setStats] = useState<{ entryCount: number; companyCount: number; avgTotal: number } | null>(null);
  const [rows, setRows] = useState<CompRow[]>([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 25, total: 0, totalPages: 0 });
  const [listStats, setListStats] = useState<{ medianTotal: number | null; p25: number | null; p75: number | null } | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const q = searchParams.get('q') ?? '';
  const company = searchParams.get('company') ?? '';
  const role = searchParams.get('role') ?? '';
  const level = searchParams.get('level') ?? '';
  const location = searchParams.get('location') ?? '';
  const sortBy = (searchParams.get('sortBy') as SortKey) || 'totalComp';
  const sortDir = (searchParams.get('sortDir') as 'asc' | 'desc') || 'desc';
  const page = Number(searchParams.get('page') ?? 1);

  useEffect(() => {
    fetchFilters().then(setFilters).catch(() => {});
    fetchStats().then(setStats).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchSalaries({ q, company, role, level, location, sortBy, sortDir, page, pageSize: 25 })
      .then((resp) => {
        setRows(resp.data);
        setPagination(resp.pagination);
        setListStats(resp.stats);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [q, company, role, level, location, sortBy, sortDir, page]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  }

  function onSort(key: SortKey) {
    const next = new URLSearchParams(searchParams);
    if (sortBy === key) next.set('sortDir', sortDir === 'asc' ? 'desc' : 'asc');
    else {
      next.set('sortBy', key);
      next.set('sortDir', 'desc');
    }
    setSearchParams(next);
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < 6) next.add(id);
      return next;
    });
  }

  return (
    <>
      <section className="hero">
        <h2>Compare compensation by level, not title</h2>
        <p>
          Structured salary intelligence across companies, locations, and compensation structures — normalized for
          apples-to-apples comparison.
        </p>
      </section>

      {stats ? (
        <div className="stats-row">
          <div className="stat-card">
            <div className="label">Entries</div>
            <div className="value">{stats.entryCount}</div>
          </div>
          <div className="stat-card">
            <div className="label">Companies</div>
            <div className="value">{stats.companyCount}</div>
          </div>
          <div className="stat-card">
            <div className="label">Avg total comp</div>
            <div className="value">{formatMoney(stats.avgTotal)}</div>
          </div>
          {listStats?.medianTotal != null && (
            <div className="stat-card">
              <div className="label">Filtered median</div>
              <div className="value">{formatMoney(listStats.medianTotal)}</div>
            </div>
          )}
        </div>
      ) : (
        <div className="stats-row">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="stat-card">
              <div style={{ height: '0.75rem', width: '60%', marginBottom: '0.35rem' }} className="skeleton" />
              <div style={{ height: '1.5rem', width: '70%' }} className="skeleton" />
            </div>
          ))}
        </div>
      )}

      <div className="panel">
        <div className="search-row">
          <label style={{ flex: 1, minWidth: 200 }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Search</span>
            <input
              type="search"
              placeholder="Company, role, level, location…"
              defaultValue={q}
              onKeyDown={(e) => {
                if (e.key === 'Enter') updateParam('q', (e.target as HTMLInputElement).value);
              }}
            />
          </label>
          <button className="btn btn-primary" onClick={() => updateParam('q', (document.querySelector('input[type=search]') as HTMLInputElement)?.value ?? '')}>
            Search
          </button>
          <button
            className="btn"
            onClick={() => {
              setSearchParams({});
              setSelected(new Set());
            }}
          >
            Reset
          </button>
        </div>

        {filters && (
          <div className="filters">
            <label>
              Company
              <select value={company} onChange={(e) => updateParam('company', e.target.value)}>
                <option value="">All</option>
                {filters.companies.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Level
              <select value={level} onChange={(e) => updateParam('level', e.target.value)}>
                <option value="">All</option>
                {filters.levels.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Role
              <select value={role} onChange={(e) => updateParam('role', e.target.value)}>
                <option value="">All</option>
                {filters.roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Location
              <select value={location} onChange={(e) => updateParam('location', e.target.value)}>
                <option value="">All</option>
                {filters.locations.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {error && <div className="error">{error}</div>}
        {loading ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 40 }} />
                  <th>Company</th>
                  <th>Role</th>
                  <th>Level</th>
                  <th>Location</th>
                  <th>Total</th>
                  <th>Structure</th>
                  <th>Breakdown</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <tr key={i}>
                    <td><div style={{ width: '20px', height: '20px' }} className="skeleton" /></td>
                    <td><div style={{ height: '1rem', width: '80%' }} className="skeleton" /></td>
                    <td><div style={{ height: '1rem', width: '70%' }} className="skeleton" /></td>
                    <td><div style={{ height: '1rem', width: '50px' }} className="skeleton" /></td>
                    <td><div style={{ height: '1rem', width: '60%' }} className="skeleton" /></td>
                    <td><div style={{ height: '1rem', width: '70%' }} className="skeleton" /></td>
                    <td><div style={{ height: '1rem', width: '50%' }} className="skeleton" /></td>
                    <td><div style={{ height: '10px', width: '80px' }} className="skeleton" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <SalaryTable
              rows={rows}
              sortBy={sortBy}
              sortDir={sortDir}
              selected={selected}
              onSort={onSort}
              onToggleSelect={toggleSelect}
            />
            <div className="pagination">
              <span>
                {pagination.total} entries · page {pagination.page} of {pagination.totalPages || 1}
              </span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-sm" disabled={page <= 1} onClick={() => updateParam('page', String(page - 1))}>
                  Previous
                </button>
                <button
                  className="btn btn-sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => updateParam('page', String(page + 1))}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {selected.size > 0 && (
        <div className="compare-tray">
          <div className="compare-chips">
            {rows
              .filter((r) => selected.has(r.id))
              .map((r) => (
                <span key={r.id} className="chip">
                  {r.company.name} {r.level}
                  <button onClick={() => toggleSelect(r.id)} aria-label="Remove">
                    ×
                  </button>
                </span>
              ))}
          </div>
          <Link
            className="btn btn-primary"
            to={`/compare?ids=${[...selected].join(',')}`}
            style={{ textDecoration: 'none' }}
          >
            Compare {selected.size} selected →
          </Link>
        </div>
      )}
    </>
  );
}

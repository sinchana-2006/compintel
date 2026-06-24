import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { compareEntries, fetchSalaries, type CompareResult, type CompRow } from '../api';
import { CompBreakdownBar } from '../components/CompBreakdownBar';
import { formatFullMoney, formatMoney } from '../utils';

export function ComparePage() {
  const [searchParams] = useSearchParams();
  const idsParam = searchParams.get('ids') ?? '';
  const [result, setResult] = useState<CompareResult | null>(null);
  const [pickerRows, setPickerRows] = useState<CompRow[]>([]);
  const [selected, setSelected] = useState<string[]>(idsParam ? idsParam.split(',').filter(Boolean) : []);
  const [loading, setLoading] = useState(false);
  const [pickerLoading, setPickerLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPickerLoading(true);
    fetchSalaries({ pageSize: 50, sortBy: 'totalComp', sortDir: 'desc' })
      .then((r) => setPickerRows(r.data))
      .catch(() => {})
      .finally(() => setPickerLoading(false));
  }, []);

  useEffect(() => {
    if (selected.length >= 2) {
      setLoading(true);
      setError(null);
      compareEntries(selected)
        .then(setResult)
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    } else {
      setResult(null);
    }
  }, [selected]);

  function toggle(id: string) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 6) return prev;
      return [...prev, id];
    });
  }

  const maxTotal = result?.summary.maxTotal ?? 1;

  return (
    <>
      <section className="hero">
        <h2>Side-by-side compensation comparison</h2>
        <p>Select 2–6 entries to compare normalized total compensation and structure breakdown.</p>
      </section>

      <div className="panel" style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.95rem' }}>Quick pick</h3>
        {pickerLoading ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
              <div key={i} style={{ height: '2rem', width: '100px', borderRadius: 'var(--radius-sm)' }} className="skeleton" />
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {pickerRows.slice(0, 12).map((r) => (
              <button
                key={r.id}
                className={`btn btn-sm ${selected.includes(r.id) ? 'btn-primary' : ''}`}
                onClick={() => toggle(r.id)}
              >
                {r.company.name} {r.level}
              </button>
            ))}
          </div>
        )}
        <p style={{ margin: '0.75rem 0 0', fontSize: '0.8rem', color: 'var(--muted)' }}>
          {selected.length}/6 selected · or pick from the{' '}
          <Link to="/">Explore table</Link>
        </p>
      </div>

      {selected.length < 2 && (
        <div className="empty">Select at least 2 entries to run a comparison.</div>
      )}

      {error && <div className="error">{error}</div>}
      {loading && (
        <div className="compare-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="compare-card">
              <div style={{ height: '1.1rem', width: '40%', marginBottom: '0.35rem' }} className="skeleton" />
              <div style={{ height: '0.85rem', width: '60%', marginBottom: '1.25rem' }} className="skeleton" />
              <div style={{ height: '1.85rem', width: '50%', marginBottom: '0.75rem' }} className="skeleton" />
              <div style={{ height: '12px', width: '100%', marginBottom: '1rem' }} className="skeleton" />
              <div style={{ height: '10px', width: '100%', marginBottom: '1rem' }} className="skeleton" />
              <div style={{ height: '0.8rem', width: '30%' }} className="skeleton" />
            </div>
          ))}
        </div>
      )}

      {result && (
        <>
          <div className="insight-banner">{result.insight}</div>
          <div className="stats-row" style={{ marginBottom: '1.5rem' }}>
            <div className="stat-card">
              <div className="label">Highest</div>
              <div className="value">{formatMoney(result.summary.maxTotal)}</div>
            </div>
            <div className="stat-card">
              <div className="label">Lowest</div>
              <div className="value">{formatMoney(result.summary.minTotal)}</div>
            </div>
            <div className="stat-card">
              <div className="label">Spread</div>
              <div className="value">{result.summary.deltaPct}%</div>
            </div>
          </div>

          <div className="compare-grid">
            {result.entries.map((entry) => (
              <div key={entry.id} className="compare-card">
                <h3>
                  <Link to={`/companies/${entry.company.slug}`}>{entry.company.name}</Link>
                </h3>
                <div className="meta">
                  {entry.level} · {entry.role} · {entry.location}
                </div>
                <div className="total-big">{formatFullMoney(entry.totalComp, entry.currency)}</div>
                <div style={{ marginTop: '0.75rem' }}>
                  <div className="level-bar-track" style={{ height: 12 }}>
                    <div
                      className="level-bar-fill"
                      style={{ width: `${(entry.totalComp / maxTotal) * 100}%` }}
                    />
                  </div>
                </div>
                <CompBreakdownBar row={entry} showLegend />
                <p style={{ margin: '1rem 0 0', fontSize: '0.8rem', color: 'var(--muted)' }}>
                  {entry.compensationStructure}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

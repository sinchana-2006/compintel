import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { fetchCompany, type CompanyDetail } from '../api';
import { CompBreakdownBar } from '../components/CompBreakdownBar';
import { formatFullMoney, formatMoney } from '../utils';

export function CompanyPage() {
  const { slug } = useParams<{ slug: string }>();
  const [company, setCompany] = useState<CompanyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetchCompany(slug)
      .then(setCompany)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <>
        <section className="hero">
          <div style={{ height: '2.25rem', width: '40%', marginBottom: '0.75rem' }} className="skeleton" />
          <div style={{ height: '1rem', width: '60%' }} className="skeleton" />
        </section>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
          <div className="panel">
            <div style={{ height: '1rem', width: '30%', marginBottom: '1rem' }} className="skeleton" />
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{ marginBottom: '0.75rem', display: 'grid', gridTemplateColumns: '64px 1fr 80px', gap: '0.75rem', alignItems: 'center' }}>
                <div style={{ height: '1rem', width: '40px' }} className="skeleton" />
                <div style={{ height: '1.5rem', width: '100%' }} className="skeleton" />
                <div style={{ height: '1rem', width: '60px' }} className="skeleton" />
              </div>
            ))}
          </div>
          <div className="panel">
            <div style={{ height: '1rem', width: '35%', marginBottom: '1rem' }} className="skeleton" />
            {[1, 2, 3, 4].map((i) => (
              <div key={i} style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                  <div style={{ height: '1rem', width: '40px' }} className="skeleton" />
                  <div style={{ height: '1rem', width: '50px' }} className="skeleton" />
                </div>
                <div style={{ height: '10px', width: '100%' }} className="skeleton" />
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  if (error) return <div className="error">{error}</div>;
  if (!company) return <div className="empty">Company not found.</div>;

  const maxMedian = Math.max(...company.levelStats.map((l) => l.medianTotal ?? 0), 1);

  return (
    <>
      <section className="hero">
        <p style={{ margin: '0 0 0.5rem', fontSize: '0.85rem' }}>
          <Link to="/companies">Companies</Link> / {company.name}
        </p>
        <h2>{company.name}</h2>
        <p>
          {company.entryCount} compensation entries across {company.locations.length} locations · median total{' '}
          {company.medianTotal != null ? formatMoney(company.medianTotal) : '—'}
        </p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
        <div className="panel">
          <h3 style={{ margin: '0 0 1rem', fontSize: '1rem' }}>Compensation by level</h3>
          <div className="level-chart">
            {company.levelStats.map((ls) => (
              <div key={ls.level} className="level-bar-row">
                <span className="level-badge">{ls.level}</span>
                <div className="level-bar-track">
                  <div
                    className="level-bar-fill"
                    style={{ width: `${((ls.medianTotal ?? 0) / maxMedian) * 100}%` }}
                  />
                </div>
                <span style={{ textAlign: 'right', fontWeight: 600 }}>
                  {ls.medianTotal != null ? formatMoney(ls.medianTotal) : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <h3 style={{ margin: '0 0 1rem', fontSize: '1rem' }}>Level structure mix</h3>
          {company.levelStats.map((ls) => (
            <div key={ls.level} style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.85rem' }}>
                <span className="level-badge">{ls.level}</span>
                <span style={{ color: 'var(--muted)' }}>{ls.count} entries</span>
              </div>
              <CompBreakdownBar
                row={{
                  baseSalary: ls.medianBase ?? 0,
                  bonus: ls.medianBonus ?? 0,
                  stock: ls.medianStock ?? 0,
                  basePct: ls.avgStructure.basePct,
                  bonusPct: ls.avgStructure.bonusPct,
                  stockPct: ls.avgStructure.stockPct,
                  currency: 'USD'
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="panel" style={{ marginTop: '1.25rem' }}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1rem' }}>All entries</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Level</th>
                <th>Role</th>
                <th>Location</th>
                <th>Total</th>
                <th>Breakdown</th>
              </tr>
            </thead>
            <tbody>
              {company.entries.map((e) => (
                <tr key={e.id}>
                  <td>
                    <span className="level-badge">{e.level}</span>
                  </td>
                  <td>{e.role}</td>
                  <td>{e.location}</td>
                  <td>
                    <strong>{formatMoney(e.totalComp, e.currency)}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                      {formatFullMoney(e.totalComp, e.currency)}
                    </div>
                  </td>
                  <td style={{ minWidth: 100 }}>
                    <CompBreakdownBar row={e} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

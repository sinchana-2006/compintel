import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { fetchCompanies, type CompanySummary } from '../api';
import { SkeletonCard } from '../components/Skeleton';
import { formatMoney } from '../utils';

export function CompaniesPage() {
  const [companies, setCompanies] = useState<CompanySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCompanies()
      .then(setCompanies)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="hero">
        <h2>Company compensation profiles</h2>
        <p>Drill into level distributions, median totals, and structure breakdowns per company.</p>
      </section>

      {error && <div className="error">{error}</div>}
      {loading ? (
        <div className="company-grid">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="company-card" style={{ pointerEvents: 'none' }}>
              <div style={{ height: '1.05rem', width: '60%', marginBottom: '0.5rem' }} className="skeleton" />
              <div style={{ height: '0.875rem', width: '40%' }} className="skeleton" />
            </div>
          ))}
        </div>
      ) : (
        <div className="company-grid">
          {companies.map((c) => (
            <Link key={c.id} to={`/companies/${c.slug}`} className="company-card">
              <h3>{c.name}</h3>
              <p>
                {c.entryCount} entries
                {c.medianTotal != null && <> · median {formatMoney(c.medianTotal)}</>}
              </p>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

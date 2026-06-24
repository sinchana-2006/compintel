import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="layout">
      <nav className="nav">
        <div className="brand">
          <div className="brand-mark">CI</div>
          <div>
            <h1>CompIntel</h1>
            <p>Level-first compensation intelligence</p>
          </div>
        </div>
        <div className="nav-links">
          <NavLink to="/" end>
            Explore
          </NavLink>
          <NavLink to="/companies">Companies</NavLink>
          <NavLink to="/compare">Compare</NavLink>
          {user && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem',
              marginLeft: '1rem',
              paddingLeft: '1rem',
              borderLeft: '1px solid var(--border)'
            }}>
              <span style={{ 
                fontSize: '0.85rem', 
                color: 'var(--text-secondary)' 
              }}>
                {user.name}
              </span>
              <button
                onClick={logout}
                style={{
                  padding: '0.4rem 0.75rem',
                  background: 'var(--surface-3)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text)',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent)';
                  e.currentTarget.style.background = 'var(--surface-2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.background = 'var(--surface-3)';
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </nav>
      <Outlet />
    </div>
  );
}

export function CompanyLink({ slug, name }: { slug: string; name: string }) {
  return <Link to={`/companies/${slug}`}>{name}</Link>;
}

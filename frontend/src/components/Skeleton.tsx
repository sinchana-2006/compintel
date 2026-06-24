export function Skeleton({ className = '', style = {} }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        background: 'linear-gradient(90deg, var(--surface-2) 25%, var(--surface-3) 50%, var(--surface-2) 75%)',
        backgroundSize: '200% 100%',
        animation: 'skeleton-shimmer 1.5s ease-in-out infinite',
        borderRadius: 'var(--radius-sm)',
        ...style
      }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div style={{ padding: '1.5rem', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
      <Skeleton style={{ height: '1.5rem', width: '60%', marginBottom: '0.75rem' }} />
      <Skeleton style={{ height: '1rem', width: '40%', marginBottom: '1.25rem' }} />
      <Skeleton style={{ height: '2rem', width: '50%', marginBottom: '1rem' }} />
      <Skeleton style={{ height: '0.75rem', width: '100%' }} />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div style={{ display: 'flex', gap: '1rem', padding: '1rem', borderBottom: '1px solid var(--border)' }}>
      <Skeleton style={{ width: '20px', height: '20px' }} />
      <Skeleton style={{ flex: 1, height: '1rem' }} />
      <Skeleton style={{ width: '100px', height: '1rem' }} />
      <Skeleton style={{ width: '80px', height: '1rem' }} />
      <Skeleton style={{ width: '120px', height: '1rem' }} />
    </div>
  );
}

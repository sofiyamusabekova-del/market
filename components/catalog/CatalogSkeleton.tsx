/** Placeholder grid while the client catalog view loads its URL state. */
export function CatalogSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" style={{ display: 'grid', gap: '2rem' }}>
      <div className="skeleton" style={{ height: 48, borderRadius: 999 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.5rem' }}>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}>
            <div className="skeleton" style={{ aspectRatio: '1 / 1', borderRadius: 18 }} />
            <div className="skeleton" style={{ height: 14, width: '40%', marginTop: 16 }} />
            <div className="skeleton" style={{ height: 18, width: '85%', marginTop: 10 }} />
            <div className="skeleton" style={{ height: 22, width: '50%', marginTop: 18 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

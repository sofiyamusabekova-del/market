// Route-level placeholder: a quiet bar under the header instead of a spinner.
export default function Loading() {
  return (
    <div className="container" aria-busy="true" aria-live="polite" style={{ padding: 'clamp(2rem, 5vw, 3.5rem) 0 6rem' }}>
      <span className="sr-only">Загрузка… / Loading…</span>
      <div className="skeleton" style={{ height: 14, width: 120 }} />
      <div className="skeleton" style={{ height: 48, width: 'min(420px, 80%)', marginTop: 16 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.5rem', marginTop: 48 }}>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="skeleton" style={{ aspectRatio: '1 / 1', borderRadius: 18 }} />
        ))}
      </div>
    </div>
  );
}

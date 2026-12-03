export default function Loading() {
  return (
    <div
      className="container"
      aria-busy="true"
      aria-live="polite"
      style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '6rem 1rem' }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          border: '3px solid var(--border-subtle)',
          borderTopColor: 'var(--accent-cyan)',
          animation: 'volt-spin 0.8s linear infinite',
        }}
      />
      <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
        Загрузка… / Loading…
      </span>
      <style>{`@keyframes volt-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

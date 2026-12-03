'use client';

// Отображается, если упал корневой layout. Должен содержать собственные <html> и <body>.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ru">
      <body style={{ background: '#0b0c10', color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
        <div role="alert" style={{ textAlign: 'center', padding: '6rem 1rem' }}>
          <h1>Что-то пошло не так · Something went wrong</h1>
          <button
            onClick={() => reset()}
            style={{ marginTop: '1.5rem', padding: '0.75rem 1.5rem', borderRadius: 8, border: 'none', cursor: 'pointer' }}
          >
            Повторить · Try again
          </button>
        </div>
      </body>
    </html>
  );
}

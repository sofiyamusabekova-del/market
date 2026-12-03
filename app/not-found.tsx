import Link from 'next/link';

// Корневая 404 для путей вне /[locale] (например, /api-подобных или с точкой в имени).
export default function NotFound() {
  return (
    <div className="container" style={{ textAlign: 'center', padding: '6rem 1rem' }}>
      <div style={{ fontSize: '4rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>404</div>
      <h1 style={{ margin: '1rem 0 0.5rem' }}>Страница не найдена · Page not found</h1>
      <Link href="/ru" style={{ color: 'var(--accent-cyan)' }}>
        На главную · Home
      </Link>
    </div>
  );
}

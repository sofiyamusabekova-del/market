import Link from 'next/link';

// Корневая 404 для путей вне /[locale] (например, /api-подобных или с точкой в имени).
export default function NotFound() {
  return (
    <div className="container status-page">
      <div className="status-code" aria-hidden="true">404</div>
      <h1>Страница не найдена · Page not found</h1>
      <div className="status-actions">
        <Link href="/ru" className="btn">
          На главную · Home
        </Link>
      </div>
    </div>
  );
}

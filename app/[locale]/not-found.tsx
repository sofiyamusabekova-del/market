import Link from 'next/link';
import { headers } from 'next/headers';

export default async function LocaleNotFound() {
  const ru = (await headers()).get('x-locale') !== 'en';
  const locale = ru ? 'ru' : 'en';

  return (
    <div className="container" style={{ textAlign: 'center', padding: '6rem 1rem' }}>
      <div style={{ fontSize: '4rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>404</div>
      <h1 style={{ margin: '1rem 0 0.5rem' }}>{ru ? 'Страница не найдена' : 'Page not found'}</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        {ru
          ? 'Возможно, страница была удалена или ссылка указана неверно.'
          : 'The page may have been removed or the link is incorrect.'}
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link href={`/${locale}`} style={{ color: 'var(--accent-cyan)' }}>
          {ru ? 'На главную' : 'Home'}
        </Link>
        <Link href={`/${locale}/catalog`} style={{ color: 'var(--accent-cyan)' }}>
          {ru ? 'В каталог' : 'Catalog'}
        </Link>
      </div>
    </div>
  );
}

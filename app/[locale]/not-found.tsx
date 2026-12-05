import Link from 'next/link';
import { headers } from 'next/headers';

export default async function LocaleNotFound() {
  const ru = (await headers()).get('x-locale') !== 'en';
  const locale = ru ? 'ru' : 'en';

  return (
    <div className="container status-page">
      <div className="status-code" aria-hidden="true">404</div>
      <h1>{ru ? 'Страница не найдена' : 'Page not found'}</h1>
      <p>
        {ru
          ? 'Возможно, страница была удалена или ссылка указана неверно.'
          : 'The page may have been removed or the link is incorrect.'}
      </p>
      <div className="status-actions">
        <Link href={`/${locale}/catalog`} className="btn">
          {ru ? 'Перейти в каталог' : 'Browse catalog'}
        </Link>
        <Link href={`/${locale}`} className="btn-ghost">
          {ru ? 'На главную' : 'Home'}
        </Link>
      </div>
    </div>
  );
}

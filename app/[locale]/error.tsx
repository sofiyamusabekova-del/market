'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const params = useParams<{ locale?: string }>();
  const ru = params?.locale !== 'en';

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container status-page" role="alert">
      <h1>{ru ? 'Что-то пошло не так' : 'Something went wrong'}</h1>
      <p>
        {ru
          ? 'Произошла ошибка при загрузке страницы. Попробуйте ещё раз.'
          : 'An error occurred while loading the page. Please try again.'}
      </p>
      <div className="status-actions">
        <button type="button" className="btn" onClick={() => reset()}>
          {ru ? 'Повторить' : 'Try again'}
        </button>
        <Link href={ru ? '/ru' : '/en'} className="btn-ghost">
          {ru ? 'На главную' : 'Home'}
        </Link>
      </div>
    </div>
  );
}

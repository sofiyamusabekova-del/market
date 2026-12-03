'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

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
    <div className="container" role="alert" style={{ textAlign: 'center', padding: '6rem 1rem' }}>
      <h1 style={{ marginBottom: '0.5rem' }}>{ru ? 'Что-то пошло не так' : 'Something went wrong'}</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        {ru
          ? 'Произошла ошибка при загрузке страницы. Попробуйте ещё раз.'
          : 'An error occurred while loading the page. Please try again.'}
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="primary" size="md" onClick={() => reset()}>
          <span>{ru ? 'Повторить' : 'Try again'}</span>
        </Button>
        <Link href={ru ? '/ru' : '/en'} style={{ color: 'var(--accent-cyan)' }}>
          {ru ? 'На главную' : 'Home'}
        </Link>
      </div>
    </div>
  );
}

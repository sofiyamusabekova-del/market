import React, { Suspense } from 'react';
import { Locale } from '@/lib/i18n';
import { getCategories, getProducts } from '@/lib/server-api';
import { CatalogView } from '@/components/catalog/CatalogView';
import { CatalogSkeleton } from '@/components/catalog/CatalogSkeleton';

interface CatalogPageProps {
  params: Promise<{ locale: string }>;
}

export default async function CatalogPage({ params }: CatalogPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';

  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <header className="page-title">
        <span className="eyebrow">{locale === 'ru' ? 'Каталог' : 'Catalog'}</span>
        <h1 style={{ marginTop: '0.5rem' }}>{locale === 'ru' ? 'Вся техника' : 'All products'}</h1>
        <p>
          {locale === 'ru'
            ? 'Оригинальная техника с официальной гарантией'
            : 'Genuine electronics with official warranty'}
        </p>
      </header>

      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogView
          products={products}
          categories={categories}
          locale={locale}
        />
      </Suspense>
    </div>
  );
}

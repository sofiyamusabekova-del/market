import React, { Suspense } from 'react';
import { Locale } from '@/lib/i18n';
import { getCategories, getProducts } from '@/lib/server-api';
import { CatalogView } from '@/components/catalog/CatalogView';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { CatalogSkeleton } from '@/components/catalog/CatalogSkeleton';

interface CategoryPageProps {
  params: Promise<{ locale: string; categorySlug: string }>;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const categorySlug = resolvedParams.categorySlug;

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ categorySlug }),
  ]);

  const currentCategory = categories.find((c) => c.slug === categorySlug);
  if (!currentCategory) {
    notFound();
  }

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <header className="page-title">
        <nav aria-label={locale === 'ru' ? 'Навигация' : 'Breadcrumb'} className="eyebrow">
          <Link href={`/${locale}/catalog`}>{locale === 'ru' ? 'Каталог' : 'Catalog'}</Link>
        </nav>
        <h1 style={{ marginTop: '0.5rem' }}>{currentCategory.name[locale]}</h1>
        <p>
          {locale === 'ru'
            ? `${currentCategory.itemCount} товаров с официальной гарантией`
            : `${currentCategory.itemCount} products with official warranty`}
        </p>
      </header>

      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogView
          products={products}
          categories={categories}
          locale={locale}
          currentCategorySlug={categorySlug}
        />
      </Suspense>
    </div>
  );
}

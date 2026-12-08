import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Locale } from '@/lib/i18n';
import { getCategories, getProducts } from '@/lib/server-api';
import { CatalogView } from '@/components/catalog/CatalogView';
import { CatalogSkeleton } from '@/components/catalog/CatalogSkeleton';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { pageMetadata } from '@/lib/seo';

interface CatalogPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: CatalogPageProps): Promise<Metadata> {
  const locale: Locale = (await params).locale === 'en' ? 'en' : 'ru';
  // Canonical has no query string, so filtered URLs (?brand=, ?q=) point to the main catalog
  return pageMetadata({
    locale,
    path: '/catalog',
    title: locale === 'en' ? 'Catalog' : 'Каталог',
    description:
      locale === 'en'
        ? 'All VOLT STORE products: smartphones, laptops, audio, consoles, wearables and home tech. Filter by brand, price and availability.'
        : 'Все товары VOLT STORE: смартфоны, ноутбуки, аудио, консоли, смарт-часы и техника для дома. Фильтры по бренду, цене и наличию.',
  });
}

export default async function CatalogPage({ params }: CatalogPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const ru = locale === 'ru';

  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <header className="page-title">
        <Breadcrumbs
          label={ru ? 'Навигация' : 'Breadcrumb'}
          items={[{ label: ru ? 'Главная' : 'Home', href: `/${locale}` }, { label: ru ? 'Каталог' : 'Catalog' }]}
        />
        <h1 style={{ marginTop: '0.75rem' }}>{ru ? 'Каталог техники' : 'All products'}</h1>
        <p>
          {ru
            ? 'Смартфоны, ноутбуки, звук и техника для дома. Фильтруйте по бренду, цене и наличию.'
            : 'Phones, laptops, audio and home tech. Filter by brand, price and availability.'}
        </p>
      </header>

      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogView products={products} categories={categories} locale={locale} />
      </Suspense>
    </div>
  );
}

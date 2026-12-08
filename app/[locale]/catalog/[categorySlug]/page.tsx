import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Locale } from '@/lib/i18n';
import { getCategories, getProducts } from '@/lib/server-api';
import { CatalogView } from '@/components/catalog/CatalogView';
import { notFound } from 'next/navigation';
import { CatalogSkeleton } from '@/components/catalog/CatalogSkeleton';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { breadcrumbLd, jsonLd, pageMetadata } from '@/lib/seo';

interface CategoryPageProps {
  params: Promise<{ locale: string; categorySlug: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { locale: rawLocale, categorySlug } = await params;
  const locale: Locale = rawLocale === 'en' ? 'en' : 'ru';
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  const category = categories.find((c) => c.slug === categorySlug);
  if (!category) return {};
  const name = category.name[locale];
  const count = products.filter((p) => p.categorySlug === categorySlug).length;
  return pageMetadata({
    locale,
    path: `/catalog/${categorySlug}`,
    title: name,
    description:
      locale === 'en'
        ? `${name} at VOLT STORE: ${count} ${count === 1 ? 'product' : 'products'} with real prices and stock. Delivery across Uzbekistan.`
        : `${name} в VOLT STORE: ${count} ${plural(count, ['товар', 'товара', 'товаров'])} с актуальными ценами и наличием. Доставка по Узбекистану.`,
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const ru = locale === 'ru';
  const categorySlug = resolvedParams.categorySlug;

  // The whole catalogue is passed down so the sidebar can show real counts for every category
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);

  const currentCategory = categories.find((c) => c.slug === categorySlug);
  if (!currentCategory) {
    notFound();
  }
  const count = products.filter((p) => p.categorySlug === categorySlug).length;

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbLd([
            { name: ru ? 'Главная' : 'Home', path: `/${locale}` },
            { name: ru ? 'Каталог' : 'Catalog', path: `/${locale}/catalog` },
            { name: currentCategory.name[locale], path: `/${locale}/catalog/${categorySlug}` },
          ])
        )}
      />
      <header className="page-title">
        <Breadcrumbs
          label={ru ? 'Навигация' : 'Breadcrumb'}
          items={[
            { label: ru ? 'Главная' : 'Home', href: `/${locale}` },
            { label: ru ? 'Каталог' : 'Catalog', href: `/${locale}/catalog` },
            { label: currentCategory.name[locale] },
          ]}
        />
        <h1 style={{ marginTop: '0.75rem' }}>{currentCategory.name[locale]}</h1>
        <p>
          {ru
            ? `${count} ${plural(count, ['товар', 'товара', 'товаров'])} в категории`
            : `${count} ${count === 1 ? 'product' : 'products'} in this category`}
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

function plural(n: number, forms: [string, string, string]) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return forms[0];
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1];
  return forms[2];
}

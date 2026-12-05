import React from 'react';
import type { Metadata } from 'next';
import { Locale } from '@/lib/i18n';
import { getCategories, getProductBySlug, getProducts } from '@/lib/server-api';
import { notFound } from 'next/navigation';
import { Price } from '@/components/ui/Price';
import { Badge } from '@/components/ui/Badge';
import { ProductCard } from '@/components/ui/ProductCard';
import { ProductActions } from './ProductActions';
import { ProductGallery } from './ProductGallery';
import styles from './ProductPage.module.css';
import Link from 'next/link';
import { Star, ShieldCheck, Truck, RotateCcw, ChevronRight } from 'lucide-react';

interface ProductDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === 'en' ? 'en' : 'ru';
  const product = await getProductBySlug(slug);
  if (!product) return {};
  return {
    title: product.title[locale],
    description: product.description[locale],
    openGraph: { title: product.title[locale], images: product.images.slice(0, 1) },
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const ru = locale === 'ru';
  const slug = resolvedParams.slug;

  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const [categories, sameCategory] = await Promise.all([
    getCategories(),
    getProducts({ categorySlug: product.categorySlug }),
  ]);
  const category = categories.find((c) => c.slug === product.categorySlug);
  const related = sameCategory.filter((p) => p.slug !== product.slug).slice(0, 4);

  const title = product.title[locale];
  const description = product.description[locale];

  const badges =
    product.isNew || product.discountPercent ? (
      <>
        {product.isNew && <Badge variant="new">{ru ? 'Новинка' : 'New'}</Badge>}
        {product.discountPercent ? <Badge variant="discount">−{product.discountPercent}%</Badge> : null}
      </>
    ) : null;

  return (
    <div className="container" style={{ paddingTop: '1.5rem', paddingBottom: 'var(--section-y)' }}>
      <nav className={styles.breadcrumbs} aria-label={ru ? 'Навигация' : 'Breadcrumb'}>
        <Link href={`/${locale}`}>{ru ? 'Главная' : 'Home'}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link href={`/${locale}/catalog`}>{ru ? 'Каталог' : 'Catalog'}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link href={`/${locale}/catalog/${product.categorySlug}`}>
          {category?.name[locale] ?? product.categorySlug}
        </Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span className={styles.currentBreadcrumb} aria-current="page">{title}</span>
      </nav>

      <div className={styles.productGrid}>
        <ProductGallery images={product.images} title={title} badges={badges} />

        <div className={styles.infoColumn}>
          <div className={styles.ratingBar}>
            <Star size={15} fill="currentColor" className={styles.star} />
            <span className={styles.ratingNum}>{product.rating.toFixed(1)}</span>
            <span className={styles.reviewText}>
              {product.reviewCount} {ru ? 'отзывов' : 'reviews'}
            </span>
            <span className={`${styles.stockBadge} ${product.inStock ? '' : styles.stockOut}`}>
              <span className={styles.stockDot} />
              {product.inStock
                ? product.stockCount > 0 && product.stockCount <= 5
                  ? ru ? `Осталось ${product.stockCount} шт.` : `Only ${product.stockCount} left`
                  : ru ? 'В наличии' : 'In stock'
                : ru ? 'Нет в наличии' : 'Out of stock'}
            </span>
          </div>

          <h1 className={styles.productTitle}>{title}</h1>

          {product.subtitle && <p className={styles.productSubtitle}>{product.subtitle[locale]}</p>}

          <div className={styles.priceBox}>
            <Price amount={product.price} oldAmount={product.oldPrice} locale={locale} size="lg" />
            {product.oldPrice && product.oldPrice > product.price && (
              <span className={styles.savingsTag}>
                {ru ? 'Выгода ' : 'You save '}
                {new Intl.NumberFormat('ru-RU').format(product.oldPrice - product.price)} {ru ? 'сум' : 'UZS'}
              </span>
            )}
          </div>

          <ProductActions product={product} locale={locale} />

          <ul className={styles.servicePerks}>
            <li className={styles.perkRow}>
              <Truck size={20} strokeWidth={1.5} className={styles.perkIcon} />
              <div>
                <strong>{ru ? 'Доставка' : 'Delivery'}</strong>
                <p>{ru ? 'По Ташкенту — день в день, по регионам — 24–48 часов.' : 'Same day in Tashkent, 24–48 hours to regions.'}</p>
              </div>
            </li>
            <li className={styles.perkRow}>
              <ShieldCheck size={20} strokeWidth={1.5} className={styles.perkIcon} />
              <div>
                <strong>{ru ? 'Гарантия 1 год' : '1-year warranty'}</strong>
                <p>{ru ? 'Официальный гарантийный талон и чек.' : 'Official warranty card and receipt.'}</p>
              </div>
            </li>
            <li className={styles.perkRow}>
              <RotateCcw size={20} strokeWidth={1.5} className={styles.perkIcon} />
              <div>
                <strong>{ru ? '14 дней на возврат' : '14-day returns'}</strong>
                <p>{ru ? 'Обмен и возврат при сохранении товарного вида.' : 'Exchange or return in original condition.'}</p>
              </div>
            </li>
          </ul>

          <section className={styles.descSection}>
            <h2>{ru ? 'Описание' : 'Overview'}</h2>
            <p className={styles.descText}>{description}</p>
          </section>

          {product.attributes.length > 0 && (
            <section className={styles.specsSection}>
              <h2>{ru ? 'Характеристики' : 'Specifications'}</h2>
              <dl className={styles.specsList}>
                {product.attributes.map((attr, idx) => (
                  <div key={idx} className={styles.specItem}>
                    <dt className={styles.specName}>{attr.name[locale]}</dt>
                    <dd className={styles.specValue}>{attr.value[locale]}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className={styles.related}>
          <div className={styles.relatedHead}>
            <h2>{ru ? 'Похожие товары' : 'You may also like'}</h2>
            <Link href={`/${locale}/catalog/${product.categorySlug}`} className={styles.relatedLink}>
              {ru ? 'Вся категория' : 'View category'} →
            </Link>
          </div>
          <div className={styles.relatedGrid}>
            {related.map((p) => (
              <ProductCard key={p.id} product={p} locale={locale} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

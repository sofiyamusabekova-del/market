import React from 'react';
import type { Metadata } from 'next';
import { Locale } from '@/lib/i18n';
import { getCategories, getProductBySlug, getProducts } from '@/lib/server-api';
import { notFound } from 'next/navigation';
import { Price } from '@/components/ui/Price';
import { Badge } from '@/components/ui/Badge';
import { ProductCard } from '@/components/ui/ProductCard';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { ProductActions } from './ProductActions';
import { ProductGallery } from './ProductGallery';
import { groupSpecs } from './specGroups';
import styles from './ProductPage.module.css';
import Link from 'next/link';
import { Star, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { Product } from '@/types';
import { absoluteUrl, breadcrumbLd, jsonLd, pageMetadata, SITE_NAME } from '@/lib/seo';

interface ProductDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === 'en' ? 'en' : 'ru';
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const desc = product.description[locale] || product.subtitle?.[locale] || product.title[locale];
  return pageMetadata({
    locale,
    path: `/product/${product.slug}`,
    title: product.title[locale],
    description: desc.length > 160 ? `${desc.slice(0, 157).trimEnd()}…` : desc,
    images: product.images,
  });
}

/** schema.org Product from the same data the page shows (price, stock, rating). */
function productLd(product: Product, locale: Locale, brand: string) {
  const url = absoluteUrl(`/${locale}/product/${product.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title[locale],
    description: product.description[locale] || undefined,
    image: product.images.filter(Boolean),
    sku: product.id,
    url,
    ...(brand ? { brand: { '@type': 'Brand', name: brand } } : {}),
    offers: {
      '@type': 'Offer',
      url,
      price: product.price,
      priceCurrency: 'UZS',
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: SITE_NAME },
    },
    // Only when the page itself shows a rating (Google requires it to be visible)
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
            bestRating: 5,
          },
        }
      : {}),
  };
}

const brandOf = (p: Product) =>
  p.attributes.find((a) => a.name.ru === 'Бренд' || a.name.en === 'Brand')?.value.ru ?? '';

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const ru = locale === 'ru';
  const slug = resolvedParams.slug;

  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const [categories, allProducts] = await Promise.all([getCategories(), getProducts()]);
  const category = categories.find((c) => c.slug === product.categorySlug);

  // Similar: same category first, then same brand; never the current product
  const brand = brandOf(product);
  const others = allProducts.filter((p) => p.slug !== product.slug);
  const sameCategory = others.filter((p) => p.categorySlug === product.categorySlug);
  const sameBrand = others.filter((p) => p.categorySlug !== product.categorySlug && brand && brandOf(p) === brand);
  const related = [...sameCategory, ...sameBrand].slice(0, 4);

  const title = product.title[locale];
  const description = product.description[locale];
  const specGroups = groupSpecs(product.attributes, locale);
  const savings = product.oldPrice && product.oldPrice > product.price ? product.oldPrice - product.price : 0;

  const badges =
    product.isNew || product.discountPercent ? (
      <>
        {product.isNew && <Badge variant="new">{ru ? 'Новинка' : 'New'}</Badge>}
        {product.discountPercent ? <Badge variant="discount">−{product.discountPercent}%</Badge> : null}
      </>
    ) : null;

  const stockLabel = product.inStock
    ? product.stockCount > 0 && product.stockCount <= 5
      ? ru ? `Осталось ${product.stockCount} шт.` : `Only ${product.stockCount} left`
      : ru ? 'В наличии' : 'In stock'
    : ru ? 'Нет в наличии' : 'Out of stock';

  return (
    <div className="container" style={{ paddingTop: '1.5rem', paddingBottom: 'var(--section-y)' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(productLd(product, locale, brand))} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbLd([
            { name: ru ? 'Главная' : 'Home', path: `/${locale}` },
            { name: ru ? 'Каталог' : 'Catalog', path: `/${locale}/catalog` },
            { name: category?.name[locale] ?? product.categorySlug, path: `/${locale}/catalog/${product.categorySlug}` },
            { name: title, path: `/${locale}/product/${product.slug}` },
          ])
        )}
      />
      <div className={styles.breadcrumbs}>
        <Breadcrumbs
          label={ru ? 'Навигация' : 'Breadcrumb'}
          items={[
            { label: ru ? 'Главная' : 'Home', href: `/${locale}` },
            { label: ru ? 'Каталог' : 'Catalog', href: `/${locale}/catalog` },
            {
              label: category?.name[locale] ?? product.categorySlug,
              href: `/${locale}/catalog/${product.categorySlug}`,
            },
            { label: title },
          ]}
        />
      </div>

      <div className={styles.productGrid}>
        <ProductGallery images={product.images} title={title} badges={badges} locale={locale} />

        <div className={styles.infoColumn}>
          <div className={styles.metaBar}>
            {brand && <span className={styles.brand}>{brand}</span>}
            <span className={`${styles.stockBadge} ${product.inStock ? '' : styles.stockOut}`}>
              <span className={styles.stockDot} aria-hidden="true" />
              {stockLabel}
            </span>
          </div>

          <h1 className={styles.productTitle}>{title}</h1>
          {product.subtitle && <p className={styles.productSubtitle}>{product.subtitle[locale]}</p>}

          {product.reviewCount > 0 && (
            <a href="#reviews" className={styles.ratingBar}>
              <Star size={15} fill="currentColor" className={styles.star} aria-hidden="true" />
              <span className={styles.ratingNum}>{product.rating.toFixed(1)}</span>
              <span className={styles.reviewText}>
                {product.reviewCount} {ru ? plural(product.reviewCount, ['отзыв', 'отзыва', 'отзывов']) : 'reviews'}
              </span>
            </a>
          )}

          <div className={styles.priceBox}>
            <Price amount={product.price} oldAmount={product.oldPrice} locale={locale} size="lg" />
            {savings > 0 && (
              <span className={styles.savingsTag}>
                {ru ? 'Выгода ' : 'You save '}
                {new Intl.NumberFormat('ru-RU').format(savings)} {ru ? 'сум' : 'UZS'}
              </span>
            )}
          </div>

          <ProductActions product={product} locale={locale} />

          {/* Same wording as the delivery and warranty pages.
              TODO(owner): warranty term differs across the site, so no number is shown. */}
          <ul className={styles.servicePerks}>
            <li className={styles.perkRow}>
              <Truck size={20} strokeWidth={1.5} className={styles.perkIcon} aria-hidden="true" />
              <div>
                <strong>{ru ? 'Доставка' : 'Delivery'}</strong>
                <p>
                  {ru
                    ? 'По Ташкенту — день в день при заказе до 16:00, по регионам — 24–48 часов.'
                    : 'Same day in Tashkent for orders before 16:00, 24–48 hours to regions.'}{' '}
                  <Link href={`/${locale}/delivery`}>{ru ? 'Подробнее' : 'Details'}</Link>
                </p>
              </div>
            </li>
            <li className={styles.perkRow}>
              <ShieldCheck size={20} strokeWidth={1.5} className={styles.perkIcon} aria-hidden="true" />
              <div>
                <strong>{ru ? 'Гарантия производителя' : 'Manufacturer warranty'}</strong>
                <p>
                  {ru ? 'Официальная гарантия и чек к каждой покупке.' : 'Official warranty and receipt with every order.'}{' '}
                  <Link href={`/${locale}/warranty`}>{ru ? 'Условия' : 'Terms'}</Link>
                </p>
              </div>
            </li>
            <li className={styles.perkRow}>
              <RotateCcw size={20} strokeWidth={1.5} className={styles.perkIcon} aria-hidden="true" />
              <div>
                <strong>{ru ? '14 дней на возврат' : '14-day returns'}</strong>
                <p>{ru ? 'Обмен и возврат при сохранении товарного вида.' : 'Exchange or return in original condition.'}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* Details below the fold, full width */}
      <div className={styles.details}>
        {description && (
          <section className={styles.descSection} aria-labelledby="pd-overview">
            <h2 id="pd-overview">{ru ? 'Описание' : 'Overview'}</h2>
            <p className={styles.descText}>{description}</p>
          </section>
        )}

        {specGroups.length > 0 && (
          <section className={styles.specsSection} aria-labelledby="pd-specs">
            <h2 id="pd-specs">{ru ? 'Характеристики' : 'Specifications'}</h2>
            {specGroups.map((group) => (
              <div key={group.key} className={styles.specGroup}>
                {specGroups.length > 1 && <h3 className={styles.specGroupTitle}>{group.title}</h3>}
                <dl className={styles.specsList}>
                  {group.items.map((attr) => (
                    <div key={attr.name.ru} className={styles.specItem}>
                      <dt className={styles.specName}>{attr.name[locale]}</dt>
                      <dd className={styles.specValue}>{attr.value[locale]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </section>
        )}

        {/* Only the real rating and count are known; there is no review list in the data.
            TODO(owner): reviews need a table in the database (schema change). */}
        <section id="reviews" className={styles.reviews} aria-labelledby="pd-reviews">
          <h2 id="pd-reviews">{ru ? 'Отзывы' : 'Reviews'}</h2>
          {product.reviewCount > 0 ? (
            <div className={styles.reviewSummary}>
              <p className={styles.reviewScore}>
                {product.rating.toFixed(1)}
                <span>/ 5</span>
              </p>
              <div>
                <div className={styles.reviewStars} aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={18}
                      fill={n <= Math.round(product.rating) ? 'currentColor' : 'none'}
                      className={styles.star}
                    />
                  ))}
                </div>
                <p className={styles.reviewNote}>
                  {ru
                    ? `Средняя оценка по ${product.reviewCount} ${plural(product.reviewCount, ['отзыву', 'отзывам', 'отзывам'])}. Тексты отзывов пока не публикуются на сайте.`
                    : `Average of ${product.reviewCount} reviews. Review texts are not published on the site yet.`}
                </p>
              </div>
            </div>
          ) : (
            <p className={styles.reviewNote}>{ru ? 'Отзывов пока нет.' : 'No reviews yet.'}</p>
          )}
        </section>
      </div>

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="pd-related">
          <div className={styles.relatedHead}>
            <h2 id="pd-related">{ru ? 'Похожие товары' : 'You may also like'}</h2>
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

function plural(n: number, forms: [string, string, string]) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return forms[0];
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1];
  return forms[2];
}

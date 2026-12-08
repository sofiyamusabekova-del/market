'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import styles from './PopularProducts.module.css';
import { ProductCard } from '@/components/ui/ProductCard';
import { Product, Category } from '@/types';
import { Locale } from '@/lib/i18n';

interface PopularProductsProps {
  /** Ranked list: bestsellers first */
  products: Product[];
  categories: Category[];
  /** Slugs already shown on the page (hero, offers): skipped in "All" when possible */
  shownElsewhere: string[];
  locale: Locale;
}

const LIMIT = 8;
const ALL = 'all';

export const PopularProducts: React.FC<PopularProductsProps> = ({ products, categories, shownElsewhere, locale }) => {
  const ru = locale === 'ru';
  const [active, setActive] = useState(ALL);

  // Tabs only for categories that actually have products — no empty tabs
  const tabs = useMemo(
    () => categories.filter((c) => products.some((p) => p.categorySlug === c.slug)),
    [categories, products]
  );

  const visible = useMemo(() => {
    if (active !== ALL) return products.filter((p) => p.categorySlug === active).slice(0, LIMIT);
    const fresh = products.filter((p) => !shownElsewhere.includes(p.slug)).slice(0, LIMIT);
    // Enough new items: show only them, in full rows of 4 (no repeats, no half-empty row)
    if (fresh.length >= 4) return fresh.slice(0, fresh.length - (fresh.length % 4));
    // Tiny catalogue: top up with items shown elsewhere rather than leave the block nearly empty
    const rest = products.filter((p) => shownElsewhere.includes(p.slug));
    return [...fresh, ...rest].slice(0, LIMIT);
  }, [active, products, shownElsewhere]);

  const activeCategory = tabs.find((c) => c.slug === active);

  return (
    <div>
      {tabs.length > 1 && (
        <div className={styles.tabs} role="group" aria-label={ru ? 'Фильтр по категории' : 'Filter by category'}>
          {[{ slug: ALL, label: ru ? 'Все' : 'All' }, ...tabs.map((c) => ({ slug: c.slug, label: c.name[locale] }))].map(
            (t) => (
              <button
                key={t.slug}
                type="button"
                className={`${styles.tab} ${active === t.slug ? styles.tabActive : ''}`}
                aria-pressed={active === t.slug}
                onClick={() => setActive(t.slug)}
              >
                {t.label}
              </button>
            )
          )}
        </div>
      )}

      {/* Short announcement instead of reading the whole grid aloud on every tab change */}
      <p className="sr-only" role="status">
        {visible.length > 0 && (ru ? `Показано товаров: ${visible.length}` : `Showing ${visible.length} products`)}
      </p>

      {visible.length > 0 ? (
        <div className={styles.grid}>
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      ) : (
        <div className={styles.empty} role="status">
          <p>{ru ? 'В этой категории пока нет товаров.' : 'No products in this category yet.'}</p>
          <button type="button" className={styles.emptyReset} onClick={() => setActive(ALL)}>
            {ru ? 'Показать все' : 'Show all'}
          </button>
        </div>
      )}

      {activeCategory && (
        <Link href={`/${locale}/catalog/${activeCategory.slug}`} className={styles.more}>
          {ru ? `Все товары: ${activeCategory.name[locale]}` : `All in ${activeCategory.name[locale]}`} →
        </Link>
      )}
    </div>
  );
};

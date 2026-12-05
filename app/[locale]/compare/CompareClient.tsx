'use client';

import React from 'react';
import Link from 'next/link';
import { GitCompareArrows, X, Star } from 'lucide-react';
import { Locale } from '@/lib/i18n';
import { Category, Product } from '@/types';
import { Price } from '@/components/ui/Price';
import { EmptyState } from '@/components/ui/EmptyState';
import { useStore } from '@/lib/store';
import styles from './compare.module.css';

interface CompareClientProps {
  locale: Locale;
  products: Product[];
  categories: Category[];
}

export default function CompareClient({ locale, products, categories }: CompareClientProps) {
  const ru = locale === 'ru';
  const { compareList, toggleCompare, clearCompare, addToCart, mounted } = useStore();
  const [onlyDiff, setOnlyDiff] = React.useState(false);

  const compared = React.useMemo(
    () => products.filter((p) => compareList.includes(p.slug)),
    [products, compareList]
  );

  const rows = React.useMemo(() => {
    const names = new Map<string, { ru: string; en: string }>();
    compared.forEach((p) => p.attributes.forEach((a) => !names.has(a.name.ru) && names.set(a.name.ru, a.name)));
    return Array.from(names.values()).map((name) => ({
      name,
      values: compared.map((p) => p.attributes.find((a) => a.name.ru === name.ru)?.value[locale] ?? '—'),
    }));
  }, [compared, locale]);

  const visibleRows = onlyDiff ? rows.filter((r) => new Set(r.values).size > 1) : rows;
  const categoryName = (slug: string) => categories.find((c) => c.slug === slug)?.name[locale] ?? slug;

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <header className={`page-title ${styles.head}`}>
        <div>
          <span className="eyebrow">{ru ? 'До 4 товаров' : 'Up to 4 items'}</span>
          <h1 style={{ marginTop: '0.5rem' }}>{ru ? 'Сравнение' : 'Compare'}</h1>
        </div>
        {mounted && compared.length > 0 && (
          <div className={styles.tools}>
            {compared.length > 1 && (
              <label className={styles.toggle}>
                <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} />
                <span className={styles.switch} aria-hidden="true" />
                {ru ? 'Только различия' : 'Differences only'}
              </label>
            )}
            <button type="button" className={styles.clear} onClick={clearCompare}>
              {ru ? 'Очистить' : 'Clear all'}
            </button>
          </div>
        )}
      </header>

      {!mounted ? (
        <div className="skeleton" style={{ height: 420, borderRadius: 28 }} />
      ) : compared.length === 0 ? (
        <EmptyState
          icon={<GitCompareArrows size={26} strokeWidth={1.5} />}
          title={ru ? 'Нечего сравнивать' : 'Nothing to compare yet'}
          text={
            ru
              ? 'Нажмите на иконку сравнения на карточке товара — характеристики появятся здесь бок о бок.'
              : 'Use the compare icon on a product card to see specs side by side.'
          }
          actionHref={`/${locale}/catalog`}
          actionLabel={ru ? 'Перейти в каталог' : 'Browse catalog'}
        />
      ) : (
        <div className={styles.scroller}>
          <table className={styles.table} style={{ ['--cols' as string]: compared.length }}>
            <thead>
              <tr>
                <th className={styles.corner} scope="col">
                  <span className="sr-only">{ru ? 'Параметр' : 'Spec'}</span>
                </th>
                {compared.map((p) => (
                  <th key={p.id} scope="col" className={styles.productCell}>
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.slug)}
                      className={styles.remove}
                      aria-label={`${ru ? 'Убрать из сравнения' : 'Remove'}: ${p.title[locale]}`}
                    >
                      <X size={15} />
                    </button>
                    <Link href={`/${locale}/product/${p.slug}`} className={styles.productLink}>
                      <span className={styles.thumb}>
                        <img src={p.images[0]} alt="" loading="lazy" />
                      </span>
                      <span className={styles.productTitle}>{p.title[locale]}</span>
                    </Link>
                    <Price amount={p.price} oldAmount={p.oldPrice} locale={locale} size="sm" />
                    <button
                      type="button"
                      className={styles.buy}
                      onClick={() => addToCart(p, 1)}
                      disabled={!p.inStock}
                    >
                      {p.inStock ? (ru ? 'В корзину' : 'Add to bag') : ru ? 'Нет в наличии' : 'Out of stock'}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">{ru ? 'Категория' : 'Category'}</th>
                {compared.map((p) => (
                  <td key={p.id}>{categoryName(p.categorySlug)}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">{ru ? 'Рейтинг' : 'Rating'}</th>
                {compared.map((p) => (
                  <td key={p.id}>
                    <span className={styles.rating}>
                      <Star size={13} fill="currentColor" /> {p.rating.toFixed(1)}
                    </span>{' '}
                    <span className={styles.muted}>· {p.reviewCount}</span>
                  </td>
                ))}
              </tr>
              {visibleRows.map((row) => (
                <tr key={row.name.ru}>
                  <th scope="row">{row.name[locale]}</th>
                  {row.values.map((v, i) => (
                    <td key={compared[i].id}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

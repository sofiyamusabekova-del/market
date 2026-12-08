'use client';

import React from 'react';
import Link from 'next/link';
import { ProductImage } from '@/components/ui/ProductImage';
import { GitCompareArrows, X, Star, Plus } from 'lucide-react';
import { Locale } from '@/lib/i18n';
import { Category, Product } from '@/types';
import { Price } from '@/components/ui/Price';
import { EmptyState } from '@/components/ui/EmptyState';
import { showToast } from '@/components/ui/Toaster';
import { useStore, COMPARE_LIMIT } from '@/lib/store';
import { pluralRu } from '@/lib/plural';
import styles from './compare.module.css';

interface CompareClientProps {
  locale: Locale;
  products: Product[];
  categories: Category[];
}

export default function CompareClient({ locale, products, categories }: CompareClientProps) {
  const ru = locale === 'ru';
  const { compareList, toggleCompare, replaceCompare, addToCart, cart, mounted } = useStore();
  const [onlyDiff, setOnlyDiff] = React.useState(false);
  const [activeCat, setActiveCat] = React.useState<string | null>(null);

  const all = React.useMemo(() => {
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    return compareList.map((s) => bySlug.get(s)).filter((p): p is Product => Boolean(p));
  }, [products, compareList]);

  // Different categories are never mixed in one table: one tab per category
  const groups = React.useMemo(() => {
    const map = new Map<string, Product[]>();
    all.forEach((p) => map.set(p.categorySlug, [...(map.get(p.categorySlug) ?? []), p]));
    return Array.from(map.entries()).map(([slug, items]) => ({ slug, items }));
  }, [all]);

  // Keep the chosen tab while it has items; otherwise show the biggest group
  const current =
    groups.find((g) => g.slug === activeCat) ?? [...groups].sort((a, b) => b.items.length - a.items.length)[0];
  const compared = current?.items ?? [];

  const rows = React.useMemo(() => {
    const names = new Map<string, { ru: string; en: string }>();
    compared.forEach((p) => p.attributes.forEach((a) => !names.has(a.name.ru) && names.set(a.name.ru, a.name)));
    return Array.from(names.values()).map((name) => {
      const values = compared.map((p) => p.attributes.find((a) => a.name.ru === name.ru)?.value[locale] ?? '—');
      return { name, values, differs: compared.length > 1 && new Set(values).size > 1 };
    });
  }, [compared, locale]);

  const visibleRows = onlyDiff ? rows.filter((r) => r.differs) : rows;
  const categoryName = (slug: string) => categories.find((c) => c.slug === slug)?.name[locale] ?? slug;
  const prices = compared.map((p) => p.price);
  const minPrice = Math.min(...prices);
  const priceDiffers = compared.length > 1 && new Set(prices).size > 1;
  const ratingDiffers =
    compared.length > 1 && new Set(compared.map((p) => `${p.rating.toFixed(1)}/${p.reviewCount}`)).size > 1;
  const diffCount = rows.filter((r) => r.differs).length + Number(priceDiffers) + Number(ratingDiffers);

  const handleClear = () => {
    const snapshot = compareList;
    replaceCompare([]);
    setOnlyDiff(false);
    showToast({
      kind: 'removed',
      heading: { ru: 'Сравнение очищено', en: 'Comparison cleared' },
      title: {
        ru: `${snapshot.length} ${pluralRu(snapshot.length, ['товар', 'товара', 'товаров'])}`,
        en: `${snapshot.length} ${snapshot.length === 1 ? 'item' : 'items'}`,
      },
      onUndo: () => replaceCompare(snapshot),
    });
  };

  const handleRemove = (p: Product) => {
    const snapshot = compareList;
    toggleCompare(p.slug);
    showToast({
      kind: 'removed',
      heading: { ru: 'Убрано из сравнения', en: 'Removed from compare' },
      title: p.title,
      onUndo: () => replaceCompare(snapshot),
    });
  };

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <header className={`page-title ${styles.head}`}>
        <div>
          <span className="eyebrow">
            {ru ? `До ${COMPARE_LIMIT} товаров одной категории` : `Up to ${COMPARE_LIMIT} items per category`}
          </span>
          <h1 style={{ marginTop: '0.5rem' }}>{ru ? 'Сравнение' : 'Compare'}</h1>
        </div>
        {mounted && all.length > 0 && (
          <button type="button" className={styles.clear} onClick={handleClear}>
            {ru ? 'Очистить сравнение' : 'Clear all'}
          </button>
        )}
      </header>

      {!mounted ? (
        <div className="skeleton" style={{ height: 420, borderRadius: 28 }} />
      ) : all.length === 0 ? (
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
        <>
          <div className={styles.bar}>
            {groups.length > 1 ? (
              <div className={styles.tabs} role="group" aria-label={ru ? 'Категория' : 'Category'}>
                {groups.map((g) => (
                  <button
                    key={g.slug}
                    type="button"
                    className={`${styles.tab} ${g.slug === current?.slug ? styles.tabActive : ''}`}
                    aria-pressed={g.slug === current?.slug}
                    onClick={() => setActiveCat(g.slug)}
                  >
                    {categoryName(g.slug)}
                    <span className={styles.tabCount}>{g.items.length}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className={styles.catLabel}>{current && categoryName(current.slug)}</p>
            )}

            {compared.length > 1 && (
              <label className={styles.toggle}>
                <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} />
                <span className={styles.switch} aria-hidden="true" />
                {ru ? 'Только различия' : 'Differences only'}
                <span className={styles.toggleCount}>{diffCount}</span>
              </label>
            )}
          </div>

          {compared.length === 1 && (
            <p className={styles.hint}>
              {ru ? 'Добавьте ещё товар из этой категории, чтобы увидеть различия. ' : 'Add another item from this category to see the differences. '}
              <Link href={`/${locale}/catalog/${current?.slug}`}>{ru ? 'Выбрать в каталоге' : 'Pick in catalog'}</Link>
            </p>
          )}

          <div className={styles.scroller} tabIndex={0} aria-label={ru ? 'Таблица сравнения' : 'Comparison table'}>
            <table className={styles.table} style={{ ['--cols' as string]: compared.length }}>
              <caption className="sr-only">
                {ru ? 'Сравнение характеристик' : 'Specification comparison'}: {current && categoryName(current.slug)}
              </caption>
              <thead>
                <tr>
                  <th className={styles.corner} scope="col">
                    <span className="sr-only">{ru ? 'Параметр' : 'Spec'}</span>
                  </th>
                  {compared.map((p) => {
                    const inCart = cart.some((i) => i.product.id === p.id);
                    return (
                      <th key={p.id} scope="col" className={styles.productCell}>
                        <button
                          type="button"
                          onClick={() => handleRemove(p)}
                          className={styles.remove}
                          aria-label={`${ru ? 'Убрать из сравнения' : 'Remove'}: ${p.title[locale]}`}
                        >
                          <X size={15} />
                        </button>
                        <Link href={`/${locale}/product/${p.slug}`} className={styles.productLink}>
                          <span className={styles.thumb}>
                            <ProductImage images={p.images} alt="" sizes="(max-width: 600px) 45vw, 220px" />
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
                          {!p.inStock
                            ? ru ? 'Нет в наличии' : 'Out of stock'
                            : inCart
                            ? ru ? 'Ещё в корзину' : 'Add one more'
                            : ru ? 'В корзину' : 'Add to bag'}
                        </button>
                      </th>
                    );
                  })}
                  {compared.length < COMPARE_LIMIT && (
                    <td className={styles.addCell}>
                      <Link href={`/${locale}/catalog/${current?.slug}`} className={styles.addLink}>
                        <span className={styles.addIcon} aria-hidden="true">
                          <Plus size={20} />
                        </span>
                        {ru ? 'Добавить товар' : 'Add a product'}
                      </Link>
                    </td>
                  )}
                </tr>
              </thead>
              <tbody>
                {(!onlyDiff || priceDiffers) && (
                <tr className={priceDiffers ? styles.diff : ''}>
                  <th scope="row">{ru ? 'Цена' : 'Price'}</th>
                  {compared.map((p) => (
                    <td key={p.id}>
                      <Price amount={p.price} locale={locale} size="sm" />
                      {priceDiffers && p.price === minPrice && (
                        <span className={styles.best}>{ru ? 'Дешевле' : 'Lowest'}</span>
                      )}
                    </td>
                  ))}
                  {compared.length < COMPARE_LIMIT && <td aria-hidden="true" />}
                </tr>
                )}
                {(!onlyDiff || ratingDiffers) && (
                <tr className={ratingDiffers ? styles.diff : ''}>
                  <th scope="row">{ru ? 'Рейтинг' : 'Rating'}</th>
                  {compared.map((p) => (
                    <td key={p.id}>
                      {p.reviewCount > 0 ? (
                        <>
                          <span className={styles.rating}>
                            <Star size={13} fill="currentColor" aria-hidden="true" /> {p.rating.toFixed(1)}
                          </span>{' '}
                          <span className={styles.muted}>
                            · {p.reviewCount} {ru ? pluralRu(p.reviewCount, ['отзыв', 'отзыва', 'отзывов']) : 'reviews'}
                          </span>
                        </>
                      ) : (
                        <span className={styles.muted}>{ru ? 'Нет отзывов' : 'No reviews'}</span>
                      )}
                    </td>
                  ))}
                  {compared.length < COMPARE_LIMIT && <td aria-hidden="true" />}
                </tr>
                )}
                {visibleRows.map((row) => (
                  <tr key={row.name.ru} className={row.differs ? styles.diff : ''}>
                    <th scope="row">
                      {row.name[locale]}
                      {row.differs && <span className="sr-only">{ru ? ' (отличается)' : ' (differs)'}</span>}
                    </th>
                    {row.values.map((v, i) => (
                      <td key={compared[i].id}>{v}</td>
                    ))}
                    {compared.length < COMPARE_LIMIT && <td aria-hidden="true" />}
                  </tr>
                ))}
                {onlyDiff && diffCount === 0 && (
                  <tr>
                    <td colSpan={compared.length + 2} className={styles.muted}>
                      {ru ? 'Характеристики совпадают.' : 'The specifications are the same.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

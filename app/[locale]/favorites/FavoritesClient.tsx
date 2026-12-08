'use client';

import React from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { Locale } from '@/lib/i18n';
import { Product } from '@/types';
import { ProductCard } from '@/components/ui/ProductCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { CatalogSkeleton } from '@/components/catalog/CatalogSkeleton';
import { showToast } from '@/components/ui/Toaster';
import { useStore } from '@/lib/store';
import { pluralRu } from '@/lib/plural';
import styles from './favorites.module.css';

export default function FavoritesClient({ locale, products }: { locale: Locale; products: Product[] }) {
  const ru = locale === 'ru';
  const { favorites, replaceFavorites, mounted } = useStore();

  // Newest saved first. Slugs of products that no longer exist are simply not shown.
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const favoriteProducts = [...favorites]
    .reverse()
    .map((slug) => bySlug.get(slug))
    .filter((p): p is Product => Boolean(p));
  const count = favoriteProducts.length;
  const inStock = favoriteProducts.filter((p) => p.inStock).length;

  const handleClear = () => {
    const snapshot = favorites;
    replaceFavorites([]);
    showToast({
      kind: 'removed',
      heading: { ru: 'Избранное очищено', en: 'Favorites cleared' },
      title: {
        ru: `${count} ${pluralRu(count, ['товар', 'товара', 'товаров'])}`,
        en: `${count} ${count === 1 ? 'item' : 'items'}`,
      },
      onUndo: () => replaceFavorites(snapshot),
    });
  };

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <header className={`page-title ${styles.head}`}>
        <div>
          <span className="eyebrow">{ru ? 'Сохранённое' : 'Saved'}</span>
          <h1 style={{ marginTop: '0.5rem' }}>{ru ? 'Избранное' : 'Favorites'}</h1>
          {mounted && count > 0 && (
            <p className={styles.sub}>
              {ru
                ? `${count} ${pluralRu(count, ['товар', 'товара', 'товаров'])}${inStock < count ? `, в наличии ${inStock}` : ''}`
                : `${count} ${count === 1 ? 'item' : 'items'}${inStock < count ? `, ${inStock} in stock` : ''}`}
            </p>
          )}
        </div>
        {mounted && count > 0 && (
          <button type="button" className={styles.clear} onClick={handleClear}>
            {ru ? 'Очистить избранное' : 'Clear favorites'}
          </button>
        )}
      </header>

      {!mounted ? (
        <CatalogSkeleton />
      ) : count === 0 ? (
        <EmptyState
          icon={<Heart size={26} strokeWidth={1.5} />}
          title={ru ? 'В избранном пока пусто' : 'No favorites yet'}
          text={
            ru
              ? 'Нажмите на сердечко на карточке товара, чтобы вернуться к нему позже. Избранное хранится в этом браузере, вход не нужен.'
              : 'Tap the heart on any product to save it for later. Favorites are kept in this browser, no sign-in needed.'
          }
          actionHref={`/${locale}/catalog`}
          actionLabel={ru ? 'Перейти в каталог' : 'Browse catalog'}
        />
      ) : (
        <>
          <div className={styles.productsGrid}>
            {favoriteProducts.map((p) => (
              <ProductCard key={p.id} product={p} locale={locale} />
            ))}
          </div>
          {/* Favorites live in localStorage (no account sync in the current API) */}
          <p className={styles.note}>
            {ru
              ? 'Избранное сохраняется в этом браузере. '
              : 'Favorites are saved in this browser. '}
            <Link href={`/${locale}/catalog`}>{ru ? 'Продолжить покупки' : 'Continue shopping'}</Link>
          </p>
        </>
      )}
    </div>
  );
}

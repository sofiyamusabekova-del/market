'use client';

import React from 'react';
import { Heart } from 'lucide-react';
import { Locale } from '@/lib/i18n';
import { Product } from '@/types';
import { ProductCard } from '@/components/ui/ProductCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { CatalogSkeleton } from '@/components/catalog/CatalogSkeleton';
import { useStore } from '@/lib/store';
import styles from './favorites.module.css';

export default function FavoritesClient({ locale, products }: { locale: Locale; products: Product[] }) {
  const ru = locale === 'ru';
  const { favorites, mounted } = useStore();
  const favoriteProducts = products.filter((p) => favorites.includes(p.slug));

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <header className="page-title">
        <span className="eyebrow">{ru ? 'Сохранённое' : 'Saved'}</span>
        <h1 style={{ marginTop: '0.5rem' }}>{ru ? 'Избранное' : 'Favorites'}</h1>
        {mounted && favoriteProducts.length > 0 && (
          <p>{ru ? `${favoriteProducts.length} товаров` : `${favoriteProducts.length} items`}</p>
        )}
      </header>

      {!mounted ? (
        <CatalogSkeleton />
      ) : favoriteProducts.length === 0 ? (
        <EmptyState
          icon={<Heart size={26} strokeWidth={1.5} />}
          title={ru ? 'В избранном пока пусто' : 'No favorites yet'}
          text={
            ru
              ? 'Нажмите на сердечко на карточке товара, чтобы вернуться к нему позже.'
              : 'Tap the heart on any product to save it for later.'
          }
          actionHref={`/${locale}/catalog`}
          actionLabel={ru ? 'Перейти в каталог' : 'Browse catalog'}
        />
      ) : (
        <div className={styles.productsGrid}>
          {favoriteProducts.map((p) => (
            <ProductCard key={p.id} product={p} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}

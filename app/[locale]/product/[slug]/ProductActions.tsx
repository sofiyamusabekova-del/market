'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';
import { Heart, GitCompareArrows, ShoppingBag, Check } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Locale } from '@/lib/i18n';
import { Product } from '@/types';
import styles from './ProductPage.module.css';

interface ProductActionsProps {
  product: Product;
  locale: Locale;
}

export const ProductActions: React.FC<ProductActionsProps> = ({ product, locale }) => {
  const ru = locale === 'ru';
  const { isFavorite, toggleFavorite, isInCompare, toggleCompare, addToCart } = useStore();
  const [added, setAdded] = React.useState(false);
  const fav = isFavorite(product.slug);
  const comp = isInCompare(product.slug);

  React.useEffect(() => {
    if (!added) return;
    const id = window.setTimeout(() => setAdded(false), 2000);
    return () => window.clearTimeout(id);
  }, [added]);

  const handleAddToCart = () => {
    addToCart(product, 1);
    setAdded(true);
  };

  return (
    <div className={styles.actionGroup}>
      <Button variant="accent" size="lg" fullWidth onClick={handleAddToCart} disabled={!product.inStock}>
        {added ? <Check size={20} /> : <ShoppingBag size={20} />}
        <span>
          {!product.inStock
            ? ru ? 'Нет в наличии' : 'Out of stock'
            : added
            ? ru ? 'Добавлено в корзину' : 'Added to bag'
            : ru ? 'Добавить в корзину' : 'Add to bag'}
        </span>
      </Button>
      <div className={styles.secondaryActions}>
        <button
          type="button"
          className={`${styles.ghostAction} ${fav ? styles.ghostActive : ''}`}
          onClick={() => toggleFavorite(product.slug)}
          aria-pressed={fav}
        >
          <Heart size={18} fill={fav ? 'currentColor' : 'none'} />
          <span>{fav ? (ru ? 'В избранном' : 'Saved') : (ru ? 'В избранное' : 'Save')}</span>
        </button>
        <button
          type="button"
          className={`${styles.ghostAction} ${comp ? styles.ghostActive : ''}`}
          onClick={() => toggleCompare(product.slug)}
          aria-pressed={comp}
        >
          <GitCompareArrows size={18} />
          <span>{comp ? (ru ? 'В сравнении' : 'Comparing') : (ru ? 'Сравнить' : 'Compare')}</span>
        </button>
      </div>
    </div>
  );
};

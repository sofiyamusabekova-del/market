'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Heart, GitCompareArrows, ShoppingBag, Check, Minus, Plus } from 'lucide-react';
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
  const { isFavorite, toggleFavorite, isInCompare, toggleCompare, addToCart, cart } = useStore();
  const [added, setAdded] = React.useState(false);
  const [qty, setQty] = React.useState(1);
  const fav = isFavorite(product.slug);
  const comp = isInCompare(product.slug);

  // Never let the cart exceed real stock: checkout rejects such orders anyway
  const inCart = cart.find((i) => i.product.id === product.id)?.quantity ?? 0;
  const maxQty = product.stockCount > 0 ? Math.max(0, product.stockCount - inCart) : 99;
  const canBuy = product.inStock && maxQty > 0;

  React.useEffect(() => {
    if (qty > Math.max(1, maxQty)) setQty(Math.max(1, maxQty));
  }, [maxQty, qty]);

  React.useEffect(() => {
    if (!added) return;
    const id = window.setTimeout(() => setAdded(false), 2500);
    return () => window.clearTimeout(id);
  }, [added]);

  const handleAddToCart = () => {
    if (!canBuy) return;
    addToCart(product, Math.min(qty, maxQty));
    setAdded(true);
    setQty(1);
  };

  const buyLabel = !product.inStock
    ? ru ? 'Нет в наличии' : 'Out of stock'
    : !canBuy
    ? ru ? 'Весь остаток уже в корзине' : 'All stock is in your bag'
    : added
    ? ru ? 'Добавлено в корзину' : 'Added to bag'
    : ru ? 'Добавить в корзину' : 'Add to bag';

  return (
    <div className={styles.actionGroup}>
      <div className={styles.buyRow}>
        {canBuy && maxQty > 1 && (
          <div className={styles.qty} role="group" aria-label={ru ? 'Количество' : 'Quantity'}>
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              aria-label={ru ? 'Меньше' : 'Decrease'}
            >
              <Minus size={16} />
            </button>
            <output aria-live="polite">{qty}</output>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
              disabled={qty >= maxQty}
              aria-label={ru ? 'Больше' : 'Increase'}
            >
              <Plus size={16} />
            </button>
          </div>
        )}
        <Button variant="accent" size="lg" fullWidth onClick={handleAddToCart} disabled={!canBuy}>
          {added ? <Check size={20} aria-hidden="true" /> : <ShoppingBag size={20} aria-hidden="true" />}
          <span>{buyLabel}</span>
        </Button>
      </div>

      {/* Confirmation stays on the page (the global toast also fires) with a way forward */}
      <p className={styles.addedNote} role="status">
        {(added || inCart > 0) && (
          <>
            {ru ? `В корзине: ${inCart} шт.` : `In your bag: ${inCart}`}{' '}
            <Link href={`/${locale}/cart`}>{ru ? 'Перейти в корзину' : 'Go to bag'} →</Link>
          </>
        )}
      </p>

      <div className={styles.secondaryActions}>
        <button
          type="button"
          className={`${styles.ghostAction} ${fav ? styles.ghostActive : ''}`}
          onClick={() => toggleFavorite(product.slug, product.title)}
          aria-pressed={fav}
        >
          <Heart size={18} fill={fav ? 'currentColor' : 'none'} aria-hidden="true" />
          <span>{fav ? (ru ? 'В избранном' : 'Saved') : ru ? 'В избранное' : 'Save'}</span>
        </button>
        <button
          type="button"
          className={`${styles.ghostAction} ${comp ? styles.ghostActive : ''}`}
          onClick={() => toggleCompare(product.slug, { categorySlug: product.categorySlug, title: product.title })}
          aria-pressed={comp}
        >
          <GitCompareArrows size={18} aria-hidden="true" />
          <span>{comp ? (ru ? 'В сравнении' : 'Comparing') : ru ? 'Сравнить' : 'Compare'}</span>
        </button>
      </div>
    </div>
  );
};

'use client';

import React from 'react';
import styles from './ProductCard.module.css';
import { Product } from '@/types';
import { Locale } from '@/lib/i18n';
import { Badge } from '@/components/ui/Badge';
import { Price } from '@/components/ui/Price';
import { Plus, Star, Heart, GitCompareArrows } from 'lucide-react';
import Link from 'next/link';
import { useStore } from '@/lib/store';

interface ProductCardProps {
  product: Product;
  locale: Locale;
  onAddToCart?: (product: Product) => void;
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80';

export const ProductCard: React.FC<ProductCardProps> = ({ product, locale, onAddToCart }) => {
  const title = product.title[locale] || product.title.ru;
  const subtitle = product.subtitle ? product.subtitle[locale] || product.subtitle.ru : '';
  const { isFavorite, toggleFavorite, isInCompare, toggleCompare, addToCart } = useStore();
  const fav = isFavorite(product.slug);
  const comp = isInCompare(product.slug);
  const href = `/${locale}/product/${product.slug}`;

  const handleAddToCart = () => {
    if (onAddToCart) onAddToCart(product);
    else addToCart(product, 1);
  };

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <Link href={href} className={styles.imageLink} tabIndex={-1} aria-hidden="true">
          <img
            src={product.images[0] || FALLBACK_IMAGE}
            alt=""
            className={styles.image}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              // Dead remote URL: try the product's next photo, then the neutral fallback
              const img = e.currentTarget;
              const tried = Number(img.dataset.attempt || 0) + 1;
              img.dataset.attempt = String(tried);
              const next = product.images[tried] || (tried <= product.images.length ? FALLBACK_IMAGE : '');
              if (next) img.src = next;
              else img.style.visibility = 'hidden';
            }}
          />
        </Link>

        <div className={styles.badges}>
          {product.isNew && <Badge variant="new">{locale === 'ru' ? 'Новинка' : 'New'}</Badge>}
          {product.discountPercent ? <Badge variant="discount">−{product.discountPercent}%</Badge> : null}
        </div>

        <div className={styles.quickActions}>
          <button
            type="button"
            onClick={() => toggleFavorite(product.slug)}
            className={`${styles.iconBtn} ${fav ? styles.favActive : ''}`}
            aria-pressed={fav}
            aria-label={locale === 'ru' ? 'В избранное' : 'Add to favorites'}
            title={locale === 'ru' ? 'В избранное' : 'Add to favorites'}
          >
            <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.slug)}
            className={`${styles.iconBtn} ${styles.compareBtn} ${comp ? styles.compareActive : ''}`}
            aria-pressed={comp}
            aria-label={locale === 'ru' ? 'Сравнить' : 'Compare'}
            title={locale === 'ru' ? 'Сравнить' : 'Compare'}
          >
            <GitCompareArrows size={16} />
          </button>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.meta}>
          <Star size={13} fill="currentColor" className={styles.star} />
          <span className={styles.rating}>{product.rating.toFixed(1)}</span>
          <span className={styles.reviews}>
            · {product.reviewCount} {locale === 'ru' ? 'отзывов' : 'reviews'}
          </span>
        </div>

        <Link href={href} className={styles.titleLink}>
          <h3 className={styles.title}>{title}</h3>
        </Link>

        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}

        <div className={styles.footerRow}>
          <Price amount={product.price} oldAmount={product.oldPrice} locale={locale} size="md" />
          <button
            type="button"
            className={styles.addBtn}
            onClick={handleAddToCart}
            disabled={!product.inStock}
            aria-label={`${locale === 'ru' ? 'В корзину' : 'Add to bag'}: ${title}`}
            title={locale === 'ru' ? 'В корзину' : 'Add to bag'}
          >
            <Plus size={18} strokeWidth={2.25} />
          </button>
        </div>
      </div>
    </article>
  );
};

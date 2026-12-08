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
import { ProductImage } from '@/components/ui/ProductImage';

interface ProductCardProps {
  product: Product;
  locale: Locale;
  onAddToCart?: (product: Product) => void;
}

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
          {/* Decorative: the title link below names the product */}
          <ProductImage
            images={product.images}
            alt=""
            sizes="(max-width: 600px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={styles.image}
          />
        </Link>

        <div className={styles.badges}>
          {product.isNew && <Badge variant="new">{locale === 'ru' ? 'Новинка' : 'New'}</Badge>}
          {product.discountPercent ? <Badge variant="discount">−{product.discountPercent}%</Badge> : null}
          {!product.inStock && <Badge variant="neutral">{locale === 'ru' ? 'Нет в наличии' : 'Out of stock'}</Badge>}
        </div>

        <div className={styles.quickActions}>
          <button
            type="button"
            onClick={() => toggleFavorite(product.slug, product.title)}
            className={`${styles.iconBtn} ${fav ? styles.favActive : ''}`}
            aria-pressed={fav}
            aria-label={locale === 'ru' ? 'В избранное' : 'Add to favorites'}
            title={
              fav
                ? locale === 'ru' ? 'Убрать из избранного' : 'Remove from favorites'
                : locale === 'ru' ? 'В избранное' : 'Add to favorites'
            }
          >
            <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.slug, { categorySlug: product.categorySlug, title: product.title })}
            className={`${styles.iconBtn} ${styles.compareBtn} ${comp ? styles.compareActive : ''}`}
            aria-pressed={comp}
            aria-label={locale === 'ru' ? 'Сравнить' : 'Compare'}
            title={
              comp
                ? locale === 'ru' ? 'Убрать из сравнения' : 'Remove from compare'
                : locale === 'ru' ? 'Сравнить' : 'Compare'
            }
          >
            <GitCompareArrows size={16} />
          </button>
        </div>
      </div>

      <div className={styles.content}>
        {product.reviewCount > 0 && (
          <div className={styles.meta}>
            <Star size={13} fill="currentColor" className={styles.star} aria-hidden="true" />
            <span className={styles.rating} aria-hidden="true">{product.rating.toFixed(1)}</span>
            <span aria-hidden="true">({product.reviewCount})</span>
            <span className="sr-only">
              {locale === 'ru'
                ? `Рейтинг ${product.rating.toFixed(1)} из 5, отзывов: ${product.reviewCount}`
                : `Rated ${product.rating.toFixed(1)} of 5, ${product.reviewCount} reviews`}
            </span>
          </div>
        )}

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

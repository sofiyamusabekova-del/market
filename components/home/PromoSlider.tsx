'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { buttonClassName } from '@/components/ui/Button';
import styles from './PromoSlider.module.css';
import { Product } from '@/types';
import { Locale, formatPrice } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { ProductImage } from '@/components/ui/ProductImage';

interface PromoSliderProps {
  products: Product[];
  locale: Locale;
}

const AUTOPLAY_MS = 7000;

export const PromoSlider: React.FC<PromoSliderProps> = ({ products, locale }) => {
  const ru = locale === 'ru';
  const { addToCart } = useStore();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = products.length;

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [index, paused, count, go]);

  if (count === 0) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(index + 1);
    if (e.key === 'ArrowLeft') go(index - 1);
  };

  return (
    <div
      className={styles.slider}
      role="region"
      aria-roledescription="carousel"
      aria-label={ru ? 'Специальные предложения' : 'Special offers'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={onKeyDown}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 48) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className={styles.viewport}>
        {products.map((p, i) => {
          const title = p.title[locale] || p.title.ru;
          const active = i === index;
          return (
            <div
              key={p.id}
              className={`${styles.slide} ${active ? styles.active : ''}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${count}`}
              aria-hidden={!active}
              inert={!active}
            >
              <div className={styles.copy}>
                {p.discountPercent ? (
                  <span className={styles.tag}>−{p.discountPercent}%</span>
                ) : null}
                <h3 className={styles.title}>{title}</h3>
                {p.subtitle && <p className={styles.subtitle}>{p.subtitle[locale] || p.subtitle.ru}</p>}
                <div className={styles.prices}>
                  <span className={styles.price}>{formatPrice(p.price, locale)}</span>
                  {p.oldPrice && p.oldPrice > p.price && (
                    <span className={styles.oldPrice}>{formatPrice(p.oldPrice, locale)}</span>
                  )}
                </div>
                <div className={styles.actions}>
                  <Link
                    href={`/${locale}/product/${p.slug}`}
                    className={buttonClassName({ variant: 'inverse', size: 'lg' })}
                  >
                    {ru ? 'Смотреть предложение' : 'View offer'}
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    className={styles.more}
                    onClick={() => addToCart(p, 1)}
                    disabled={!p.inStock}
                  >
                    {p.inStock ? (ru ? 'В корзину' : 'Add to bag') : ru ? 'Нет в наличии' : 'Out of stock'}
                  </button>
                </div>
              </div>
              <div className={styles.visual}>
                <ProductImage images={p.images} alt={title} sizes="(max-width: 900px) 100vw, 50vw" />
              </div>
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className={styles.controls}>
          <div className={styles.dots}>
            {products.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className={`${styles.dot} ${i === index ? styles.dotActive : ''}`}
                onClick={() => go(i)}
                aria-label={`${ru ? 'Слайд' : 'Slide'} ${i + 1}`}
                aria-current={i === index}
              >
                {/* The button is the 44px touch area; the bar inside is what you see */}
                <span className={styles.dotBar}>
                  {i === index && !paused && <span className={styles.progress} key={index} />}
                </span>
              </button>
            ))}
          </div>
          <div className={styles.arrows}>
            <button type="button" className={styles.arrow} onClick={() => go(index - 1)} aria-label={ru ? 'Назад' : 'Previous'}>
              <ChevronLeft size={20} />
            </button>
            <button type="button" className={styles.arrow} onClick={() => go(index + 1)} aria-label={ru ? 'Вперёд' : 'Next'}>
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

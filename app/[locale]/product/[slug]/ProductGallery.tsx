'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ProductImage } from '@/components/ui/ProductImage';
import { ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';
import styles from './ProductPage.module.css';

interface ProductGalleryProps {
  images: string[];
  title: string;
  badges?: React.ReactNode;
  locale: 'ru' | 'en';
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({ images, title, badges, locale }) => {
  const ru = locale === 'ru';
  const [active, setActive] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const touchX = useRef<number | null>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const count = images.length;
  const current = images[active] ?? images[0];

  const go = (next: number) => setActive(((next % count) + count) % count);

  const onTouchStart = (e: React.TouchEvent) => (touchX.current = e.touches[0].clientX);
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null || count < 2) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
    touchX.current = null;
  };

  // Lightbox: lock scroll, keyboard (Esc / arrows), focus in on open and back on close
  useEffect(() => {
    if (zoomOpen) {
      document.body.style.overflow = 'hidden';
      closeBtnRef.current?.focus();
    } else if (wasOpen.current) {
      document.body.style.overflow = '';
      openBtnRef.current?.focus();
    }
    wasOpen.current = zoomOpen;
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
      if (e.key === 'ArrowRight') setActive((i) => (i + 1) % count);
      if (e.key === 'ArrowLeft') setActive((i) => (i - 1 + count) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [zoomOpen, count]);

  if (!current) return <div className={styles.galleryColumn}><div className={styles.mainImageWrapper} /></div>;

  const arrows = (variant: string) =>
    count > 1 && (
      <>
        <button
          type="button"
          className={`${styles.galleryArrow} ${styles.galleryPrev} ${variant}`}
          onClick={() => go(active - 1)}
          aria-label={ru ? 'Предыдущее фото' : 'Previous photo'}
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          className={`${styles.galleryArrow} ${styles.galleryNext} ${variant}`}
          onClick={() => go(active + 1)}
          aria-label={ru ? 'Следующее фото' : 'Next photo'}
        >
          <ChevronRight size={20} />
        </button>
      </>
    );

  return (
    <div className={styles.galleryColumn}>
      <div
        className={styles.mainImageWrapper}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        role="group"
        aria-roledescription={ru ? 'галерея' : 'gallery'}
        aria-label={count > 1 ? `${title}: ${ru ? 'фото' : 'photo'} ${active + 1} / ${count}` : title}
      >
        {badges && <div className={styles.badgeList}>{badges}</div>}
        <button
          ref={openBtnRef}
          type="button"
          className={styles.zoomTrigger}
          onClick={() => setZoomOpen(true)}
          aria-label={ru ? 'Увеличить фото' : 'Enlarge photo'}
        >
          <ProductImage
            images={[current]}
            alt={title}
            priority={active === 0}
            sizes="(max-width: 900px) 100vw, 55vw"
            className={styles.mainImage}
          />
          <span className={styles.zoomHint} aria-hidden="true">
            <Maximize2 size={16} />
          </span>
        </button>
        {arrows('')}
      </div>

      {count > 1 && (
        <div className={styles.thumbList} aria-label={ru ? 'Все фото' : 'All photos'}>
          {images.map((img, idx) => (
            <button
              key={img}
              type="button"
              aria-current={idx === active}
              aria-label={`${ru ? 'Фото' : 'Photo'} ${idx + 1}`}
              className={`${styles.thumbWrapper} ${idx === active ? styles.thumbActive : ''}`}
              onClick={() => setActive(idx)}
            >
              <ProductImage images={[img]} alt="" sizes="76px" className={styles.thumbImage} />
            </button>
          ))}
        </div>
      )}

      {zoomOpen && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={(e) => e.target === e.currentTarget && setZoomOpen(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.lightboxClose}
            onClick={() => setZoomOpen(false)}
            aria-label={ru ? 'Закрыть' : 'Close'}
          >
            <X size={22} />
          </button>
          <div className={styles.lightboxImage}>
            <ProductImage images={[current]} alt={title} sizes="100vw" />
          </div>
          {arrows(styles.lightboxArrow)}
          {count > 1 && (
            <p className={styles.lightboxCount} aria-live="polite">
              {active + 1} / {count}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

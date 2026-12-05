'use client';

import React, { useState } from 'react';
import styles from './ProductPage.module.css';

interface ProductGalleryProps {
  images: string[];
  title: string;
  badges?: React.ReactNode;
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({ images, title, badges }) => {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className={styles.galleryColumn}>
      <div className={styles.mainImageWrapper}>
        {badges && <div className={styles.badgeList}>{badges}</div>}
        {current && <img key={current} src={current} alt={title} className={styles.mainImage} fetchPriority="high" />}
      </div>

      {images.length > 1 && (
        <div className={styles.thumbList} role="tablist" aria-label="Gallery">
          {images.map((img, idx) => (
            <button
              key={img}
              type="button"
              role="tab"
              aria-selected={idx === active}
              aria-label={`${title} — ${idx + 1}`}
              className={`${styles.thumbWrapper} ${idx === active ? styles.thumbActive : ''}`}
              onClick={() => setActive(idx)}
            >
              <img src={img} alt="" className={styles.thumbImage} loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

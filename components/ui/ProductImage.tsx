'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ImageOff } from 'lucide-react';
import imageHosts from '@/lib/image-hosts.json';
import styles from './ProductImage.module.css';

interface ProductImageProps {
  /** Candidate URLs in order; the next one is tried if a photo fails to load. */
  images: Array<string | null | undefined>;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

const optimizable = new Set(imageHosts.hosts);

/** next/image only for known hosts; anything else (e.g. a URL typed in the admin) is shown as-is. */
function canOptimize(src: string): boolean {
  if (src.startsWith('/')) return true;
  try {
    const url = new URL(src);
    return url.protocol === 'https:' && optimizable.has(url.hostname);
  } catch {
    return false;
  }
}

/**
 * Product photo that fills its positioned parent.
 * Dead URLs fall through to the product's next photo, then to a neutral
 * placeholder, never to a photo of some other device.
 */
export function ProductImage({ images, alt, sizes, priority = false, className }: ProductImageProps) {
  const candidates = images.filter((s): s is string => typeof s === 'string' && s.trim() !== '');
  // Remember failed URLs, not an index, so a reused component (tabs, slides) never skips a good photo
  const [failed, setFailed] = useState<string[]>([]);
  const src = candidates.find((s) => !failed.includes(s));

  if (!src) {
    return (
      <span className={styles.placeholder} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
        <ImageOff size={28} strokeWidth={1.5} aria-hidden="true" />
      </span>
    );
  }

  return (
    <Image
      key={src}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!canOptimize(src)}
      className={className}
      onError={() => setFailed((f) => [...f, src])}
    />
  );
}

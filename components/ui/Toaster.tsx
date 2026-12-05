'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import styles from './Toaster.module.css';

type ToastPayload = { kind: 'cart'; title: { ru: string; en: string } };
type ToastItem = ToastPayload & { id: number };

const EVENT = 'voltstore:toast';

/** Fire-and-forget notification; safe to call from anywhere on the client. */
export function showToast(payload: ToastPayload) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ToastPayload>(EVENT, { detail: payload }));
}

export const Toaster: React.FC<{ locale: 'ru' | 'en' }> = ({ locale }) => {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    let seq = 0;
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<ToastPayload>).detail;
      const id = ++seq;
      // Keep only the latest two so rapid clicks don't stack a wall of toasts
      setItems((prev) => [...prev.slice(-1), { ...detail, id }]);
      window.setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3200);
    };
    window.addEventListener(EVENT, onToast);
    return () => window.removeEventListener(EVENT, onToast);
  }, []);

  return (
    <div className={styles.region} role="status" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={styles.toast}>
          <span className={styles.icon}>
            <Check size={14} strokeWidth={3} />
          </span>
          <div className={styles.body}>
            <strong>{locale === 'ru' ? 'Добавлено в корзину' : 'Added to bag'}</strong>
            <span className={styles.title}>{t.title[locale] || t.title.ru}</span>
          </div>
          <Link href={`/${locale}/cart`} className={styles.action}>
            {locale === 'ru' ? 'Корзина' : 'View bag'}
          </Link>
        </div>
      ))}
    </div>
  );
};

'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Trash2, AlertCircle } from 'lucide-react';
import styles from './Toaster.module.css';

type Text = { ru: string; en: string };

type ToastPayload =
  | { kind: 'cart'; title: Text }
  | { kind: 'removed'; title: Text; heading?: Text; onUndo?: () => void }
  | { kind: 'error'; title: Text; text?: Text }
  | { kind: 'success'; title: Text; text?: Text };
type ToastItem = ToastPayload & { id: number };

const EVENT = 'voltstore:toast';

/** Fire-and-forget notification; safe to call from anywhere on the client. */
export function showToast(payload: ToastPayload) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ToastPayload>(EVENT, { detail: payload }));
}

export const Toaster: React.FC<{ locale: 'ru' | 'en' }> = ({ locale }) => {
  const [items, setItems] = useState<ToastItem[]>([]);
  const ru = locale === 'ru';

  useEffect(() => {
    let seq = 0;
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<ToastPayload>).detail;
      const id = ++seq;
      // Keep only the latest two so rapid clicks don't stack a wall of toasts
      setItems((prev) => [...prev.slice(-1), { ...detail, id }]);
      // Undo and errors stay a little longer: they need reading or an action
      const ttl = detail.kind === 'removed' || detail.kind === 'error' ? 5000 : 3200;
      window.setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), ttl);
    };
    window.addEventListener(EVENT, onToast);
    return () => window.removeEventListener(EVENT, onToast);
  }, []);

  const dismiss = (id: number) => setItems((prev) => prev.filter((t) => t.id !== id));

  return (
    <div className={styles.region} role="status" aria-live="polite">
      {items.map((t) => {
        const tr = (x: Text) => x[locale] || x.ru;
        let icon = <Check size={14} strokeWidth={3} />;
        let heading: string;
        let line: string | undefined;
        let action: React.ReactNode = null;

        if (t.kind === 'cart') {
          heading = ru ? 'Добавлено в корзину' : 'Added to bag';
          line = tr(t.title);
          action = (
            <Link href={`/${locale}/cart`} className={styles.action}>
              {ru ? 'Корзина' : 'View bag'}
            </Link>
          );
        } else if (t.kind === 'removed') {
          icon = <Trash2 size={13} strokeWidth={2.5} />;
          heading = t.heading ? tr(t.heading) : ru ? 'Удалено из корзины' : 'Removed from bag';
          line = tr(t.title);
          if (t.onUndo) {
            const undo = t.onUndo;
            action = (
              <button
                type="button"
                className={styles.action}
                onClick={() => {
                  undo();
                  dismiss(t.id);
                }}
              >
                {ru ? 'Вернуть' : 'Undo'}
              </button>
            );
          }
        } else {
          if (t.kind === 'error') icon = <AlertCircle size={14} strokeWidth={2.5} />;
          heading = tr(t.title);
          line = t.text ? tr(t.text) : undefined;
        }

        return (
          <div key={t.id} className={`${styles.toast} ${t.kind === 'error' ? styles.error : ''}`}>
            <span className={styles.icon} aria-hidden="true">
              {icon}
            </span>
            <div className={styles.body}>
              <strong>{heading}</strong>
              {line && <span className={styles.title}>{line}</span>}
            </div>
            {action}
          </div>
        );
      })}
    </div>
  );
};

import React from 'react';
import { Info } from 'lucide-react';
import { CartChange } from '@/lib/store';
import { formatPrice } from '@/lib/i18n';
import styles from './CartNotice.module.css';

/** Tells the customer what changed in their saved cart since they added the items. */
export const CartNotice: React.FC<{ changes: CartChange[]; locale: 'ru' | 'en' }> = ({ changes, locale }) => {
  if (changes.length === 0) return null;
  const ru = locale === 'ru';
  return (
    <div className={styles.notice} role="status">
      <Info size={18} className={styles.icon} aria-hidden="true" />
      <div>
        <strong>{ru ? 'Корзина обновлена по актуальному каталогу' : 'Your bag was updated from the current catalog'}</strong>
        <ul>
          {changes.map((c, i) => {
            const title = c.title[locale] || c.title.ru;
            const text =
              c.kind === 'price'
                ? ru
                  ? `цена изменилась: ${formatPrice(c.from, locale)} → ${formatPrice(c.to, locale)}`
                  : `price changed: ${formatPrice(c.from, locale)} → ${formatPrice(c.to, locale)}`
                : c.kind === 'qty'
                ? ru
                  ? `в наличии только ${c.to} шт., количество уменьшено`
                  : `only ${c.to} in stock, quantity reduced`
                : ru
                ? 'закончился, удалите его, чтобы оформить заказ'
                : 'is out of stock, remove it to check out';
            return (
              <li key={i}>
                <span className={styles.name}>{title}</span>: {text}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

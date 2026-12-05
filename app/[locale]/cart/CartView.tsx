'use client';

import React from 'react';
import { Locale } from '@/lib/i18n';
import styles from './cart.module.css';
import Link from 'next/link';
import { ShoppingBag, ArrowRight, Plus, Minus, ShieldCheck, X } from 'lucide-react';
import { Price } from '@/components/ui/Price';
import { EmptyState } from '@/components/ui/EmptyState';
import { useStore } from '@/lib/store';
import { useTelegram } from '@/lib/telegram-context';
import { useRouter } from 'next/navigation';

interface CartViewProps {
  locale: Locale;
}

export const CartView: React.FC<CartViewProps> = ({ locale }) => {
  const router = useRouter();
  const { cart, removeFromCart, updateCartQuantity, clearCart, totalAmount, subtotal, discountTotal, mounted } = useStore();
  const { isTelegram, mainButton, backButton, hapticFeedback } = useTelegram();
  const ru = locale === 'ru';

  React.useEffect(() => {
    if (!isTelegram) return;

    // Setup native back button
    backButton.show();
    const unsubBack = backButton.onClick(() => {
      hapticFeedback.impactOccurred('light');
      router.push(`/${locale}/catalog`);
    });

    if (cart.length > 0) {
      mainButton.setText(
        locale === 'ru'
          ? `ОФОРМИТЬ ЗАКАЗ (${totalAmount.toLocaleString('ru-RU')} UZS)`
          : `CHECKOUT (${totalAmount.toLocaleString('en-US')} UZS)`
      );
      mainButton.show();
      mainButton.enable();
      const unsubMain = mainButton.onClick(() => {
        hapticFeedback.impactOccurred('medium');
        router.push(`/${locale}/checkout`);
      });

      return () => {
        unsubBack();
        unsubMain();
        mainButton.hide();
        backButton.hide();
      };
    } else {
      mainButton.hide();
      return () => {
        unsubBack();
        backButton.hide();
      };
    }
  }, [isTelegram, cart, totalAmount, locale, mainButton, backButton, hapticFeedback, router]);

  // Cart lives in localStorage: wait for it instead of flashing the empty state
  if (!mounted) {
    return (
      <div className={`container ${styles.cartContainer}`}>
        <div className="skeleton" style={{ height: 56, width: 280, marginBottom: 32 }} />
        <div className={styles.cartLayout}>
          <div className="skeleton" style={{ height: 320, borderRadius: 28 }} />
          <div className="skeleton" style={{ height: 360, borderRadius: 28 }} />
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className={`container ${styles.cartContainer}`}>
        <EmptyState
          icon={<ShoppingBag size={26} strokeWidth={1.5} />}
          title={ru ? 'В корзине пока пусто' : 'Your bag is empty'}
          text={
            ru
              ? 'Добавьте товары из каталога — доставим по Ташкенту в день заказа.'
              : 'Add products from the catalog — same-day delivery in Tashkent.'
          }
          actionHref={`/${locale}/catalog`}
          actionLabel={ru ? 'Перейти в каталог' : 'Browse catalog'}
        />
      </div>
    );
  }

  const itemCount = cart.reduce((c, i) => c + i.quantity, 0);

  return (
    <div className={`container ${styles.cartContainer}`}>
      <header className={styles.cartHead}>
        <div>
          <span className="eyebrow">{ru ? `${itemCount} товаров` : `${itemCount} items`}</span>
          <h1 className={styles.cartHeading}>{ru ? 'Корзина' : 'Your bag'}</h1>
        </div>
        <button type="button" className={styles.clearBtn} onClick={clearCart}>
          {ru ? 'Очистить корзину' : 'Clear bag'}
        </button>
      </header>

      <div className={styles.cartLayout}>
        <ul className={styles.itemsList}>
          {cart.map((item) => {
            const title = item.product.title[locale] || item.product.title.ru;
            const href = `/${locale}/product/${item.product.slug}`;
            return (
              <li key={item.product.id} className={styles.cartItem}>
                <Link href={href} className={styles.itemImageWrapper} tabIndex={-1} aria-hidden="true">
                  <img src={item.product.images[0]} alt="" className={styles.itemImage} />
                </Link>

                <div className={styles.itemDetails}>
                  <Link href={href} className={styles.itemTitle}>
                    {title}
                  </Link>
                  <span className={styles.itemPriceUnit}>
                    <Price amount={item.product.price} locale={locale} size="sm" />
                    {ru ? ' за шт.' : ' each'}
                  </span>

                  <div className={styles.quantityControls}>
                    <button
                      type="button"
                      className={styles.qtyBtn}
                      onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                      aria-label={ru ? 'Уменьшить количество' : 'Decrease quantity'}
                    >
                      <Minus size={14} />
                    </button>
                    <span className={styles.qtyCount} aria-live="polite">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className={styles.qtyBtn}
                      onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                      aria-label={ru ? 'Увеличить количество' : 'Increase quantity'}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className={styles.itemActions}>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => removeFromCart(item.product.id)}
                    aria-label={`${ru ? 'Удалить' : 'Remove'}: ${title}`}
                  >
                    <X size={16} />
                  </button>
                  <Price amount={item.product.price * item.quantity} locale={locale} size="md" />
                </div>
              </li>
            );
          })}
        </ul>

        <aside className={styles.summaryCard}>
          <h2 className={styles.summaryTitle}>{ru ? 'Итого' : 'Summary'}</h2>

          <div className={styles.summaryRow}>
            <span>{ru ? 'Товары' : 'Subtotal'}</span>
            <Price amount={subtotal} locale={locale} size="sm" />
          </div>

          {discountTotal > 0 && (
            <div className={styles.summaryRow}>
              <span>{ru ? 'Скидка' : 'Discount'}</span>
              <span className={styles.discountValue}>
                −<Price amount={discountTotal} locale={locale} size="sm" />
              </span>
            </div>
          )}

          <div className={styles.summaryRow}>
            <span>{ru ? 'Доставка' : 'Delivery'}</span>
            <span>{ru ? 'на следующем шаге' : 'next step'}</span>
          </div>

          <div className={styles.summaryTotalRow}>
            <span className={styles.summaryTotalLabel}>{ru ? 'К оплате' : 'Total'}</span>
            <Price amount={totalAmount} locale={locale} size="lg" />
          </div>

          <Link href={`/${locale}/checkout`} className={styles.checkoutBtn}>
            {ru ? 'Оформить заказ' : 'Checkout'}
            <ArrowRight size={18} />
          </Link>

          <p className={styles.guaranteeNotice}>
            <ShieldCheck size={16} strokeWidth={1.75} />
            {ru ? 'Безопасная оплата и официальная гарантия 1 год' : 'Secure payment and 1-year official warranty'}
          </p>
        </aside>
      </div>
    </div>
  );
};

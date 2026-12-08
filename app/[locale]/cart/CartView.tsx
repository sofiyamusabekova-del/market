'use client';

import React from 'react';
import { Locale } from '@/lib/i18n';
import styles from './cart.module.css';
import Link from 'next/link';
import { ProductImage } from '@/components/ui/ProductImage';
import { ShoppingBag, ArrowRight, Plus, Minus, ShieldCheck, X, Truck } from 'lucide-react';
import { Price } from '@/components/ui/Price';
import { EmptyState } from '@/components/ui/EmptyState';
import { buttonClassName } from '@/components/ui/Button';
import { CartNotice } from '@/components/cart/CartNotice';
import { useFreshCart } from '@/components/cart/useFreshCart';
import { showToast } from '@/components/ui/Toaster';
import { useStore } from '@/lib/store';
import { useTelegram } from '@/lib/telegram-context';
import { useRouter } from 'next/navigation';
import { pluralRu } from '@/lib/plural';

interface CartViewProps {
  locale: Locale;
}

export const CartView: React.FC<CartViewProps> = ({ locale }) => {
  const router = useRouter();
  const { cart, removeFromCart, updateCartQuantity, clearCart, replaceCart, totalAmount, subtotal, discountTotal, mounted } =
    useStore();
  const { isTelegram, mainButton, backButton, hapticFeedback } = useTelegram();
  const { changes } = useFreshCart();
  const ru = locale === 'ru';
  const unavailable = cart.filter((i) => i.product.inStock === false);
  const canCheckout = cart.length > 0 && unavailable.length === 0;

  React.useEffect(() => {
    if (!isTelegram) return;

    // Setup native back button
    backButton.show();
    const unsubBack = backButton.onClick(() => {
      hapticFeedback.impactOccurred('light');
      router.push(`/${locale}/catalog`);
    });

    if (canCheckout) {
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
  }, [isTelegram, canCheckout, totalAmount, locale, mainButton, backButton, hapticFeedback, router]);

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
              ? 'Добавьте товары из каталога — они сохранятся здесь, даже если закрыть страницу.'
              : 'Add products from the catalog — they stay here even if you close the page.'
          }
          actionHref={`/${locale}/catalog`}
          actionLabel={ru ? 'Перейти в каталог' : 'Browse catalog'}
        />
      </div>
    );
  }

  const itemCount = cart.reduce((c, i) => c + i.quantity, 0);

  // Clearing is easy to hit by mistake: no confirm dialog, but a toast with "Undo"
  const handleClear = () => {
    const snapshot = cart;
    clearCart();
    showToast({
      kind: 'removed',
      title: {
        ru: `${snapshot.length} ${pluralRu(snapshot.length, ['позиция', 'позиции', 'позиций'])}`,
        en: `${snapshot.length} ${snapshot.length === 1 ? 'item' : 'items'}`,
      },
      onUndo: () => replaceCart(snapshot),
    });
  };

  return (
    <div className={`container ${styles.cartContainer}`}>
      <header className={styles.cartHead}>
        <div>
          <span className="eyebrow">
            {ru ? `${itemCount} ${pluralRu(itemCount, ['товар', 'товара', 'товаров'])}` : `${itemCount} items`}
          </span>
          <h1 className={styles.cartHeading}>{ru ? 'Корзина' : 'Your bag'}</h1>
        </div>
        <button type="button" className={styles.clearBtn} onClick={handleClear}>
          {ru ? 'Очистить корзину' : 'Clear bag'}
        </button>
      </header>

      <CartNotice changes={changes} locale={locale} />

      <div className={styles.cartLayout}>
        <ul className={styles.itemsList}>
          {cart.map((item) => {
            const p = item.product;
            const title = p.title[locale] || p.title.ru;
            const href = `/${locale}/product/${p.slug}`;
            const out = p.inStock === false;
            const max = p.stockCount > 0 ? p.stockCount : 99;
            const atMax = item.quantity >= max;
            return (
              <li key={p.id} className={`${styles.cartItem} ${out ? styles.cartItemOut : ''}`}>
                <Link href={href} className={styles.itemImageWrapper} tabIndex={-1} aria-hidden="true">
                  <ProductImage images={p.images} alt="" sizes="120px" className={styles.itemImage} />
                </Link>

                <div className={styles.itemDetails}>
                  <Link href={href} className={styles.itemTitle}>
                    {title}
                  </Link>
                  {p.subtitle?.[locale] && <span className={styles.itemSubtitle}>{p.subtitle[locale]}</span>}
                  <span className={styles.itemPriceUnit}>
                    <Price amount={p.price} locale={locale} size="sm" />
                    {ru ? ' за шт.' : ' each'}
                  </span>

                  {out ? (
                    <span className={styles.outNote}>{ru ? 'Нет в наличии' : 'Out of stock'}</span>
                  ) : (
                    <div className={styles.qtyRow}>
                      <div className={styles.quantityControls} role="group" aria-label={`${ru ? 'Количество' : 'Quantity'}: ${title}`}>
                        <button
                          type="button"
                          className={styles.qtyBtn}
                          onClick={() => updateCartQuantity(p.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          aria-label={ru ? 'Уменьшить количество' : 'Decrease quantity'}
                        >
                          <Minus size={14} />
                        </button>
                        <output className={styles.qtyCount} aria-live="polite">
                          {item.quantity}
                        </output>
                        <button
                          type="button"
                          className={styles.qtyBtn}
                          onClick={() => updateCartQuantity(p.id, Math.min(max, item.quantity + 1))}
                          disabled={atMax}
                          aria-label={ru ? 'Увеличить количество' : 'Increase quantity'}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      {atMax && p.stockCount > 0 && (
                        <span className={styles.stockNote}>
                          {ru ? `Это весь остаток: ${p.stockCount} шт.` : `That's all we have: ${p.stockCount}`}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className={styles.itemActions}>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => removeFromCart(p.id)}
                    aria-label={`${ru ? 'Удалить' : 'Remove'}: ${title}`}
                  >
                    <X size={16} />
                  </button>
                  <Price amount={p.price * item.quantity} locale={locale} size="md" />
                </div>
              </li>
            );
          })}
        </ul>

        <aside className={styles.summaryCard} aria-labelledby="cart-summary">
          <h2 id="cart-summary" className={styles.summaryTitle}>
            {ru ? 'Итого' : 'Summary'}
          </h2>

          <div className={styles.summaryRow}>
            <span>
              {ru ? 'Товары' : 'Items'} ({itemCount})
            </span>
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

          {/* Promo codes: TODO(owner) — not supported by the database schema, so no field is shown */}

          {canCheckout ? (
            <Link
              href={`/${locale}/checkout`}
              className={buttonClassName({ variant: 'primary', size: 'lg', fullWidth: true, className: styles.checkoutBtn })}
            >
              {ru ? 'Перейти к оформлению' : 'Continue to checkout'}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ) : (
            <>
              <button type="button" disabled className={buttonClassName({ variant: 'primary', size: 'lg', fullWidth: true })}>
                {ru ? 'Перейти к оформлению' : 'Continue to checkout'}
              </button>
              <p className={styles.blockNote} role="status">
                {ru
                  ? 'Удалите товары, которых нет в наличии, чтобы оформить заказ.'
                  : 'Remove out-of-stock items to check out.'}
              </p>
            </>
          )}

          <ul className={styles.assurance}>
            <li>
              <ShieldCheck size={16} strokeWidth={1.75} aria-hidden="true" />
              {/* TODO(owner): warranty term differs across the site, so no number is shown */}
              {ru ? 'Официальная гарантия производителя' : 'Official manufacturer warranty'}
            </li>
            <li>
              <Truck size={16} strokeWidth={1.75} aria-hidden="true" />
              {ru ? 'Цены и наличие проверяются при оформлении' : 'Prices and stock are confirmed at checkout'}
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
};

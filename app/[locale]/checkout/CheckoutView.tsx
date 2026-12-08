'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Locale } from '@/lib/i18n';
import styles from './checkout.module.css';
import { useStore, CustomerInfo } from '@/lib/store';
import { DELIVERY_FEES, DeliveryMethod, getDeliveryFee } from '@/lib/delivery';
import { useTelegram } from '@/lib/telegram-context';
import { storeInfo } from '@/lib/store-info';
import { pluralRu } from '@/lib/plural';
import { Price } from '@/components/ui/Price';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { CartNotice } from '@/components/cart/CartNotice';
import { useFreshCart } from '@/components/cart/useFreshCart';
import { showToast } from '@/components/ui/Toaster';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProductImage } from '@/components/ui/ProductImage';
import { AlertTriangle, ArrowLeft, CheckCircle2, Lock, X, ShoppingBag, CreditCard } from 'lucide-react';

interface CheckoutViewProps {
  locale: Locale;
}

type PaymentMethod = CustomerInfo['paymentMethod'];
type Field = 'fullName' | 'phone' | 'email' | 'city' | 'address' | 'terms';

const CITIES = [
  { value: 'Ташкент', en: 'Tashkent' },
  { value: 'Самарканд', en: 'Samarkand' },
  { value: 'Бухара', en: 'Bukhara' },
  { value: 'Андижан', en: 'Andijan' },
  { value: 'Фергана', en: 'Fergana' },
];

export const CheckoutView: React.FC<CheckoutViewProps> = ({ locale }) => {
  const ru = locale === 'ru';
  const router = useRouter();
  const { cart, totalAmount, subtotal, discountTotal, createOrder, updateOrderStatus, mounted } = useStore();
  const { isTelegram, user: tgUser, backButton, hapticFeedback } = useTelegram();
  const { changes, recheck } = useFreshCart();

  const [fullName, setFullName] = useState(tgUser ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') : '');
  const [phone, setPhone] = useState('+998 ');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Ташкент');
  const [address, setAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('courier');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('test_card');
  const [notes, setNotes] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [submitError, setSubmitError] = useState('');
  // A ref, not state: two fast clicks happen before React re-renders the disabled button
  const inFlight = useRef(false);
  const submitBtnRef = useRef<HTMLButtonElement>(null);
  const confirmBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (tgUser) {
      const name = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ');
      if (name) setFullName((prev) => prev || name);
    }
  }, [tgUser]);

  useEffect(() => {
    if (!isTelegram) return;
    backButton.show();
    const unsub = backButton.onClick(() => {
      hapticFeedback.impactOccurred('light');
      router.push(`/${locale}/cart`);
    });
    return () => {
      unsub();
      backButton.hide();
    };
  }, [isTelegram, backButton, hapticFeedback, router, locale]);

  // Test payment dialog: focus in, Escape closes, focus back to the submit button
  useEffect(() => {
    if (!showTestModal) return;
    confirmBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !inFlight.current) setShowTestModal(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    const submitBtn = submitBtnRef.current;
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      submitBtn?.focus();
    };
  }, [showTestModal]);

  const deliveryFee = getDeliveryFee(deliveryMethod);
  const finalOrderTotal = totalAmount + deliveryFee;
  const itemCount = cart.reduce((c, i) => c + i.quantity, 0);
  const unavailable = cart.filter((i) => i.product.inStock === false);

  if (!mounted) {
    return (
      <div className={`container ${styles.checkoutContainer}`}>
        <div className="skeleton" style={{ height: 56, width: 320, marginBottom: 32 }} />
        <div className={styles.checkoutLayout}>
          <div className="skeleton" style={{ height: 480, borderRadius: 28 }} />
          <div className="skeleton" style={{ height: 420, borderRadius: 28 }} />
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className={`container ${styles.checkoutContainer}`}>
        <EmptyState
          icon={<ShoppingBag size={26} strokeWidth={1.5} />}
          title={ru ? 'Корзина пуста' : 'Your bag is empty'}
          text={ru ? 'Чтобы оформить заказ, добавьте товары из каталога.' : 'Add products from the catalog to place an order.'}
          actionHref={`/${locale}/catalog`}
          actionLabel={ru ? 'Перейти в каталог' : 'Browse catalog'}
        />
      </div>
    );
  }

  // Same rules as the server (lib/order-api.ts), with messages for people
  const allErrors: Partial<Record<Field, string>> = {};
  if (fullName.trim().length < 2) allErrors.fullName = ru ? 'Укажите имя и фамилию' : 'Enter your full name';
  if (phone.replace(/\D/g, '').length < 9)
    allErrors.phone = ru ? 'Укажите номер полностью, например +998 90 123 45 67' : 'Enter the full number, e.g. +998 90 123 45 67';
  if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    allErrors.email = ru ? 'Проверьте адрес почты, например name@mail.uz' : 'Check the email, e.g. name@mail.uz';
  if (deliveryMethod === 'express' && city !== 'Ташкент')
    allErrors.city = ru ? 'Экспресс-доставка работает только по Ташкенту' : 'Express delivery is available in Tashkent only';
  if (deliveryMethod !== 'pickup' && address.trim().length < 5)
    allErrors.address = ru ? 'Укажите улицу, дом и квартиру' : 'Enter street, building and apartment';
  if (!acceptTerms) allErrors.terms = ru ? 'Подтвердите согласие с условиями' : 'Please accept the terms';

  const errorFor = (f: Field) => (submitted || touched[f] ? allErrors[f] : undefined);
  const blur = (f: Field) => () => setTouched((t) => ({ ...t, [f]: true }));
  const fieldProps = (f: Field) => ({
    id: `co-${f}`,
    'aria-invalid': errorFor(f) ? true : undefined,
    'aria-describedby': errorFor(f) ? `co-${f}-error` : undefined,
    onBlur: blur(f),
  });
  const errorText = (f: Field) =>
    errorFor(f) ? (
      <span id={`co-${f}-error`} className={styles.errorText}>
        {errorFor(f)}
      </span>
    ) : null;

  const handleStartCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setSubmitError('');
    const firstInvalid = (['fullName', 'phone', 'email', 'city', 'address', 'terms'] as Field[]).find((f) => allErrors[f]);
    if (firstInvalid) {
      document.getElementById(`co-${firstInvalid}`)?.focus();
      return;
    }
    if (unavailable.length > 0 || inFlight.current) return;
    if (paymentMethod === 'test_card') setShowTestModal(true);
    else executeOrderCreation();
  };

  const failOrder = (message: string) => {
    inFlight.current = false;
    setIsProcessing(false);
    setShowTestModal(false);
    setSubmitError(message);
    showToast({ kind: 'error', title: { ru: 'Заказ не оформлен', en: 'Order not placed' }, text: { ru: message, en: message } });
  };

  const executeOrderCreation = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setIsProcessing(true);
    const customer: CustomerInfo = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      city,
      // TODO(owner): pickup address comes from lib/store-info.ts (the site had two different addresses)
      address: deliveryMethod === 'pickup' ? `Самовывоз из шоурума (${storeInfo.address.ru})` : address.trim(),
      deliveryMethod,
      paymentMethod,
      notes,
    };

    let data: any = null;
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
          customer,
        }),
      });
      data = await response.json();
    } catch {
      data = null;
    }

    // Only the server creates orders (it computes prices and stock). The cart is kept on any error.
    if (!data?.success || !data.order) {
      const raw: string = data?.error || '';
      if (/stock|available/i.test(raw)) {
        recheck();
        failOrder(
          ru
            ? 'Некоторых товаров уже нет в нужном количестве. Мы обновили корзину — проверьте её и попробуйте снова.'
            : 'Some items are no longer available in that quantity. We updated your bag — check it and try again.'
        );
      } else if (!data) {
        failOrder(
          ru
            ? 'Не удалось связаться с сервером. Проверьте интернет и попробуйте ещё раз — корзина сохранена.'
            : 'Could not reach the server. Check your connection and try again — your bag is saved.'
        );
      } else {
        failOrder(
          ru
            ? 'Не удалось оформить заказ. Проверьте данные и попробуйте ещё раз — корзина сохранена.'
            : `Could not place the order${raw ? `: ${raw}` : ''}. Your bag is saved.`
        );
      }
      return;
    }

    const serverOrder = data.order;
    const orderNumber: string = serverOrder.orderNumber;
    createOrder(customer, serverOrder);
    showToast({
      kind: 'success',
      title: { ru: 'Заказ оформлен', en: 'Order placed' },
      text: { ru: `Номер заказа ${orderNumber}`, en: `Order number ${orderNumber}` },
    });

    // Cash on delivery: no online gateway
    if (paymentMethod === 'cash') {
      router.push(`/${locale}/order/${orderNumber}`);
      return;
    }

    // Online payment: the server takes the amount from the order and confirms the payment
    try {
      const initRes = await fetch('/api/payments/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber,
          provider: paymentMethod === 'test_card' ? 'test' : paymentMethod,
          locale,
        }),
      });
      const initData = await initRes.json();
      if (initData.success && initData.simulated) {
        updateOrderStatus(orderNumber, 'paid');
      }
      if (initData.success && initData.redirectUrl && !initData.simulated) {
        window.location.assign(initData.redirectUrl);
        return;
      }
    } catch (paymentErr) {
      console.error('Online payment init error:', paymentErr);
    }

    router.push(`/${locale}/order/${orderNumber}`);
  };

  const deliveryOptions: { id: DeliveryMethod; label: string; desc: string }[] = [
    {
      id: 'courier',
      label: ru ? 'Курьером' : 'Courier',
      desc: ru
        ? 'По Ташкенту — день в день при заказе до 16:00, по регионам — 24–48 часов'
        : 'Same day in Tashkent for orders before 16:00, 24–48 hours to regions',
    },
    {
      id: 'express',
      label: ru ? 'Экспресс по Ташкенту' : 'Express in Tashkent',
      // TODO(owner): confirm the express time; it is the only place on the site that names it
      desc: ru ? 'Только по Ташкенту, в течение 2–3 часов' : 'Tashkent only, within 2–3 hours',
    },
    {
      id: 'pickup',
      label: ru ? 'Самовывоз из шоурума' : 'Showroom pickup',
      desc: `${storeInfo.address[locale]} · ${storeInfo.hours.showroom[locale]}`,
    },
  ];

  const paymentOptions: { id: PaymentMethod; label: string; desc: string }[] = [
    {
      id: 'test_card',
      label: ru ? 'Банковская карта (тестовый режим)' : 'Bank card (test mode)',
      desc: ru ? 'Uzcard, Humo, Visa. Деньги не списываются' : 'Uzcard, Humo, Visa. No money is charged',
    },
    { id: 'payme', label: 'Payme', desc: ru ? 'Приложение Payme или карта Uzcard / Humo' : 'Payme app or Uzcard / Humo card' },
    { id: 'click', label: 'Click', desc: ru ? 'Приложение Click или QR-код' : 'Click app or QR code' },
    {
      id: 'stripe',
      label: ru ? 'Международная карта' : 'International card',
      desc: ru ? 'Visa, Mastercard, Apple Pay через Stripe' : 'Visa, Mastercard, Apple Pay via Stripe',
    },
    {
      id: 'cash',
      label: ru ? 'При получении' : 'On delivery',
      desc: ru ? 'Наличными или картой курьеру после осмотра' : 'Cash or card to the courier after inspection',
    },
  ];

  const errorCount = submitted ? Object.keys(allErrors).length : 0;

  return (
    <div className={`container ${styles.checkoutContainer}`}>
      <Link href={`/${locale}/cart`} className={styles.backLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>{ru ? 'Назад в корзину' : 'Back to bag'}</span>
      </Link>

      <h1 className={styles.checkoutHeading}>{ru ? 'Оформление заказа' : 'Checkout'}</h1>

      <CartNotice changes={changes} locale={locale} />

      <form onSubmit={handleStartCheckout} className={styles.checkoutLayout} noValidate>
        <div className={styles.formSection}>
          {/* Step 1: Contact */}
          <fieldset className={styles.sectionBlock}>
            <legend className={styles.sectionTitle}>
              <span className={styles.sectionNumber} aria-hidden="true">1</span>
              <span>{ru ? 'Контактные данные' : 'Contact details'}</span>
            </legend>

            <div className={styles.formGrid}>
              <div className={styles.inputGroup}>
                <label className={styles.label} htmlFor="co-fullName">
                  {ru ? 'Имя и фамилия' : 'Full name'} <span className={styles.req} aria-hidden="true">*</span>
                </label>
                <input
                  {...fieldProps('fullName')}
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={styles.input}
                />
                {errorText('fullName')}
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.label} htmlFor="co-phone">
                  {ru ? 'Телефон' : 'Phone'} <span className={styles.req} aria-hidden="true">*</span>
                </label>
                <input
                  {...fieldProps('phone')}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  placeholder="+998 90 123 45 67"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={styles.input}
                />
                {errorText('phone')}
              </div>

              <div className={styles.inputGroupFull}>
                <label className={styles.label} htmlFor="co-email">
                  {ru ? 'Электронная почта' : 'Email'} <span className={styles.optional}>{ru ? '— необязательно' : '— optional'}</span>
                </label>
                <input
                  {...fieldProps('email')}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.input}
                />
                {errorText('email')}
              </div>
            </div>
          </fieldset>

          {/* Step 2: Delivery */}
          <fieldset className={styles.sectionBlock}>
            <legend className={styles.sectionTitle}>
              <span className={styles.sectionNumber} aria-hidden="true">2</span>
              <span>{ru ? 'Доставка' : 'Delivery'}</span>
            </legend>

            <div className={styles.optionsGrid} role="radiogroup" aria-label={ru ? 'Способ доставки' : 'Delivery method'}>
              {deliveryOptions.map((o) => {
                const fee = DELIVERY_FEES[o.id];
                return (
                  <label key={o.id} className={`${styles.optionCard} ${deliveryMethod === o.id ? styles.optionCardActive : ''}`}>
                    <input
                      type="radio"
                      name="delivery"
                      value={o.id}
                      checked={deliveryMethod === o.id}
                      onChange={() => setDeliveryMethod(o.id)}
                      className={styles.radioInput}
                    />
                    <span className={styles.radioCircle} aria-hidden="true" />
                    <span className={styles.optionText}>
                      <span className={styles.optionLabel}>{o.label}</span>
                      <span className={styles.optionDesc}>{o.desc}</span>
                    </span>
                    <span className={`${styles.optionPrice} ${fee === 0 ? styles.optionFree : ''}`}>
                      {fee === 0 ? (ru ? 'Бесплатно' : 'Free') : <Price amount={fee} locale={locale} size="sm" />}
                    </span>
                  </label>
                );
              })}
            </div>

            {deliveryMethod !== 'pickup' && (
              <div className={styles.formGrid}>
                <div className={styles.inputGroup}>
                  <label className={styles.label} htmlFor="co-city">
                    {ru ? 'Город' : 'City'}
                  </label>
                  <select {...fieldProps('city')} value={city} onChange={(e) => setCity(e.target.value)} className={styles.select}>
                    {CITIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {ru ? c.value : c.en}
                      </option>
                    ))}
                  </select>
                  {errorText('city')}
                </div>

                <div className={styles.inputGroupFull}>
                  <label className={styles.label} htmlFor="co-address">
                    {ru ? 'Адрес: улица, дом, квартира' : 'Address: street, building, apartment'}{' '}
                    <span className={styles.req} aria-hidden="true">*</span>
                  </label>
                  <input
                    {...fieldProps('address')}
                    type="text"
                    autoComplete="street-address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className={styles.input}
                  />
                  {errorText('address')}
                </div>
              </div>
            )}
          </fieldset>

          {/* Step 3: Payment */}
          <fieldset className={styles.sectionBlock}>
            <legend className={styles.sectionTitle}>
              <span className={styles.sectionNumber} aria-hidden="true">3</span>
              <span>{ru ? 'Оплата' : 'Payment'}</span>
            </legend>

            <div className={styles.optionsGrid} role="radiogroup" aria-label={ru ? 'Способ оплаты' : 'Payment method'}>
              {paymentOptions.map((o) => (
                <label key={o.id} className={`${styles.optionCard} ${paymentMethod === o.id ? styles.optionCardActive : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value={o.id}
                    checked={paymentMethod === o.id}
                    onChange={() => setPaymentMethod(o.id)}
                    className={styles.radioInput}
                  />
                  <span className={styles.radioCircle} aria-hidden="true" />
                  <span className={styles.optionText}>
                    <span className={styles.optionLabel}>{o.label}</span>
                    <span className={styles.optionDesc}>{o.desc}</span>
                  </span>
                </label>
              ))}
            </div>

            <div className={styles.inputGroupFull}>
              <label className={styles.label} htmlFor="co-notes">
                {ru ? 'Комментарий к заказу' : 'Order notes'} <span className={styles.optional}>{ru ? '— необязательно' : '— optional'}</span>
              </label>
              <textarea
                id="co-notes"
                rows={2}
                placeholder={ru ? 'Код домофона, удобное время звонка' : 'Intercom code, preferred call time'}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={styles.textarea}
              />
            </div>
          </fieldset>
        </div>

        {/* Order summary */}
        <aside className={styles.summaryBox} aria-labelledby="co-summary">
          <h2 id="co-summary" className={styles.summaryTitle}>
            {ru ? 'Ваш заказ' : 'Your order'}{' '}
            <span className={styles.summaryCount}>
              {itemCount} {ru ? pluralRu(itemCount, ['товар', 'товара', 'товаров']) : itemCount === 1 ? 'item' : 'items'}
            </span>
          </h2>

          <ul className={styles.orderPreviewList}>
            {cart.map((item) => (
              <li key={item.product.id} className={styles.orderPreviewItem}>
                <span className={styles.previewThumb}>
                  <ProductImage images={item.product.images} alt="" sizes="48px" />
                  <span className={styles.previewQty}>{item.quantity}</span>
                </span>
                <span className={styles.previewName}>{item.product.title[locale] || item.product.title.ru}</span>
                <Price amount={item.product.price * item.quantity} locale={locale} size="sm" />
              </li>
            ))}
          </ul>

          <div className={styles.summaryRow}>
            <span>{ru ? 'Товары' : 'Items'}</span>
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
            <span>{deliveryFee === 0 ? (ru ? 'Бесплатно' : 'Free') : <Price amount={deliveryFee} locale={locale} size="sm" />}</span>
          </div>

          <div className={styles.totalRow}>
            <span className={styles.totalLabel}>{ru ? 'Итого' : 'Total'}</span>
            <span className={styles.totalValue}>
              <Price amount={finalOrderTotal} locale={locale} size="lg" />
            </span>
          </div>

          <div className={styles.checkboxRow}>
            <input
              {...fieldProps('terms')}
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
            />
            <label htmlFor="co-terms">
              {ru ? 'Я принимаю ' : 'I accept the '}
              <Link href={`/${locale}/terms`} target="_blank">
                {ru ? 'условия продажи' : 'terms of sale'}
              </Link>
              {ru ? ' и ' : ' and '}
              <Link href={`/${locale}/privacy`} target="_blank">
                {ru ? 'политику конфиденциальности' : 'privacy policy'}
              </Link>
            </label>
          </div>
          {errorText('terms')}

          {errorCount > 0 && (
            <p className={styles.errorSummary} role="alert">
              {ru
                ? `Проверьте форму: ${errorCount} ${pluralRu(errorCount, ['поле заполнено', 'поля заполнены', 'полей заполнены'])} неверно.`
                : `Please fix ${errorCount} ${errorCount === 1 ? 'field' : 'fields'} above.`}
            </p>
          )}
          {unavailable.length > 0 && (
            <p className={styles.errorSummary} role="alert">
              {ru ? 'В корзине есть товары, которых нет в наличии. ' : 'Your bag has out-of-stock items. '}
              <Link href={`/${locale}/cart`}>{ru ? 'Перейти в корзину' : 'Go to bag'}</Link>
            </p>
          )}
          {submitError && (
            <p role="alert" className={styles.errorSummary}>
              {submitError}
            </p>
          )}

          <Button
            ref={submitBtnRef}
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={unavailable.length > 0}
            loading={isProcessing}
          >
            {!isProcessing && <Lock size={18} aria-hidden="true" />}
            <span>
              {isProcessing ? (ru ? 'Оформляем заказ…' : 'Placing order…') : ru ? 'Подтвердить заказ' : 'Place order'}
            </span>
          </Button>

          <p className={styles.testBanner}>
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{ru ? 'Тестовый режим оплаты: реальные деньги не списываются.' : 'Payment test mode: no real money is charged.'}</span>
          </p>
        </aside>
      </form>

      {/* Test payment dialog */}
      {showTestModal && (
        <div
          className={styles.modalBackdrop}
          onClick={(e) => e.target === e.currentTarget && !inFlight.current && setShowTestModal(false)}
        >
          <div className={styles.modalContent} role="dialog" aria-modal="true" aria-labelledby="co-test-title">
            <div className={styles.modalHeader}>
              <h2 id="co-test-title" className={styles.modalTitle}>
                <CreditCard size={20} aria-hidden="true" />
                {ru ? 'Тестовая оплата' : 'Test payment'}
              </h2>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setShowTestModal(false)}
                disabled={isProcessing}
                aria-label={ru ? 'Закрыть' : 'Close'}
              >
                <X size={20} />
              </button>
            </div>

            <div className={styles.testCardPreview} aria-hidden="true">
              <div className={styles.testCardTop}>
                <span>VOLT CARD</span>
                <span>TEST</span>
              </div>
              <div className={styles.testCardNumber}>8600 •••• •••• 4242</div>
              <div className={styles.testCardBottom}>
                <span>{fullName.toUpperCase() || 'CARDHOLDER'}</span>
                <span>12/28</span>
              </div>
            </div>

            <p className={styles.modalText}>
              {ru
                ? 'Это симуляция: деньги не списываются. Заказ будет создан и отмечен как оплаченный.'
                : 'This is a simulation: no money is charged. The order will be created and marked as paid.'}
            </p>

            <div className={styles.modalAmount}>
              <span>{ru ? 'Сумма' : 'Amount'}</span>
              <Price amount={finalOrderTotal} locale={locale} size="md" />
            </div>

            <Button
              ref={confirmBtnRef}
              type="button"
              variant="primary"
              size="lg"
              fullWidth
              loading={isProcessing}
              onClick={executeOrderCreation}
            >
              {isProcessing ? (
                ru ? 'Оформляем заказ…' : 'Placing order…'
              ) : (
                <>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>{ru ? 'Оплатить (тест)' : 'Pay (test)'}</span>
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

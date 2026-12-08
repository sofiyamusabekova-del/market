import React from 'react';
import { Locale } from '@/lib/i18n';
import styles from './info.module.css';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { Truck, Clock, ShieldCheck, MapPin } from 'lucide-react';

interface DeliveryPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: DeliveryPageProps): Promise<Metadata> {
  const locale: Locale = (await params).locale === 'en' ? 'en' : 'ru';
  return pageMetadata({
    locale,
    path: '/delivery',
    title: locale === 'en' ? 'Delivery and payment' : 'Доставка и оплата',
    description:
      locale === 'en'
        ? 'Same-day delivery in Tashkent for orders before 16:00, 24–48 hours to regions. Pickup, payment methods and costs.'
        : 'По Ташкенту — день в день при заказе до 16:00, по регионам — 24–48 часов. Самовывоз, способы оплаты и стоимость.',
  });
}

export default async function DeliveryPage({ params }: DeliveryPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <h1 className={styles.title}>
        {locale === 'ru' ? 'Доставка и оплата' : 'Delivery & Payment'}
      </h1>

      <div className={styles.infoGrid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <Truck size={24} className={styles.icon} />
            <h3>{locale === 'ru' ? 'Доставка по Ташкенту' : 'Tashkent Delivery'}</h3>
          </div>
          <p>
            {locale === 'ru'
              ? 'Доставка день в день при заказе до 16:00. Стоимость видна при оформлении заказа.'
              : 'Same-day delivery for orders before 16:00. The cost is shown at checkout.'}
            {/* TODO(owner): the page promised free delivery from 5 000 000 сум, but checkout always charges.
                Restore the threshold here only together with the server calculation in lib/delivery.ts. */}
          </p>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <Clock size={24} className={styles.icon} />
            <h3>{locale === 'ru' ? 'Доставка по Узбекистану' : 'Regions Delivery'}</h3>
          </div>
          <p>
            {locale === 'ru'
              ? 'Доставка во все областные центры за 24–48 часов надежной курьерской службой с трек-номером.'
              : 'Reliable courier delivery across all regional centers within 24–48 hours with live tracking.'}
          </p>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <ShieldCheck size={24} className={styles.icon} />
            <h3>{locale === 'ru' ? 'Способы оплаты' : 'Payment Methods'}</h3>
          </div>
          <p>
            {locale === 'ru'
              ? 'Онлайн через Payme, Click или картой Visa / Mastercard, либо наличными и картой курьеру при получении.'
              : 'Online via Payme, Click or a Visa / Mastercard card, or cash and card to the courier on delivery.'}
          </p>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <MapPin size={24} className={styles.icon} />
            <h3>{locale === 'ru' ? 'Самовывоз' : 'Store Pickup'}</h3>
          </div>
          <p>
            {locale === 'ru'
              ? 'Пункт выдачи и демонстрационный зал в Ташкенте. Проверка техники перед оплатой.'
              : 'Pickup point & showroom in Tashkent. Hands-on testing before purchase.'}
          </p>
        </div>
      </div>
    </div>
  );
}

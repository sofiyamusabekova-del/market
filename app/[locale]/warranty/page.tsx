import React from 'react';
import { Locale } from '@/lib/i18n';
import { storeInfo } from '@/lib/store-info';
import styles from '../delivery/info.module.css';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { ShieldCheck, RotateCcw, AlertCircle } from 'lucide-react';

interface WarrantyPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: WarrantyPageProps): Promise<Metadata> {
  const locale: Locale = (await params).locale === 'en' ? 'en' : 'ru';
  // TODO(owner): warranty term is not confirmed, so the description names no number
  return pageMetadata({
    locale,
    path: '/warranty',
    title: locale === 'en' ? 'Warranty and returns' : 'Гарантия и возврат',
    description:
      locale === 'en'
        ? 'Manufacturer warranty with every purchase, the term is stated on the warranty card. 14 days to return or exchange.'
        : 'Гарантия производителя на каждую покупку, срок указан в гарантийном талоне. 14 дней на возврат и обмен.',
  });
}

export default async function WarrantyPage({ params }: WarrantyPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <h1 className={styles.title}>
        {locale === 'ru' ? 'Гарантия и возврат' : 'Warranty & Returns'}
      </h1>

      <div className={styles.infoGrid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <ShieldCheck size={24} className={styles.icon} />
            <h3>{locale === 'ru' ? 'Официальная гарантия' : 'Official Warranty'}</h3>
          </div>
          {/* TODO(owner): the site showed both "1 год" and "12–24 месяца"; no term is shown until confirmed */}
          <p>
            {locale === 'ru'
              ? 'На технику действует гарантия производителя. Срок указан в гарантийном талоне конкретного устройства.'
              : 'Devices come with the manufacturer’s warranty. The term is stated on each device’s warranty card.'}
          </p>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <RotateCcw size={24} className={styles.icon} />
            <h3>{locale === 'ru' ? '14 дней на возврат' : '14 Days Hassle-free Returns'}</h3>
          </div>
          <p>
            {locale === 'ru'
              ? 'Возврат или обмен товара надлежащего качества в течение 14 дней с момента получения при сохранности упаковки.'
              : 'Return or exchange within 14 days of purchase in original condition and packaging.'}
          </p>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <AlertCircle size={24} className={styles.icon} />
            <h3>{locale === 'ru' ? 'Гарантийный случай' : 'Warranty claims'}</h3>
          </div>
          {/* TODO(owner): name the authorized service centres only after they are confirmed */}
          <p>
            {locale === 'ru'
              ? `Если с устройством что-то не так, позвоните в поддержку: ${storeInfo.phone}. Подскажем, куда обратиться, и поможем с диагностикой.`
              : `If something is wrong with your device, call support: ${storeInfo.phone}. We’ll tell you where to go and help with diagnostics.`}
          </p>
        </div>
      </div>
    </div>
  );
}

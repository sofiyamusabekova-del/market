import React from 'react';
import type { Metadata } from 'next';
import { Locale } from '@/lib/i18n';
import styles from '../delivery/info.module.css';
import { pageMetadata } from '@/lib/seo';
import { FileText, ShoppingCart, RotateCcw, CreditCard, AlertTriangle } from 'lucide-react';

interface TermsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: TermsPageProps): Promise<Metadata> {
  const locale: Locale = (await params).locale === 'en' ? 'en' : 'ru';
  return pageMetadata({
    locale,
    path: '/terms',
    title: locale === 'en' ? 'Terms of Sale' : 'Условия продажи',
    description:
      locale === 'en'
        ? 'VOLT STORE terms of sale: placing an order, prices, payment, returns and liability.'
        : 'Условия продажи VOLT STORE: оформление заказа, цены, оплата, возврат и ответственность.',
  });
}

// ВНИМАНИЕ: текст-шаблон. По PRD (§8, §12) юридические тексты и политика возврата
// должны быть проверены и утверждены владельцем магазина до запуска.
const sections = [
  {
    icon: ShoppingCart,
    title: { ru: 'Оформление заказа', en: 'Placing an order' },
    text: {
      ru: 'Заказ считается принятым после получения номера заказа. Цена фиксируется на момент оформления и рассчитывается сервером магазина. Мы можем связаться с вами для подтверждения заказа по указанному телефону.',
      en: 'An order is accepted once you receive an order number. The price is fixed at checkout and calculated by the store server. We may contact you by phone to confirm the order.',
    },
  },
  {
    icon: CreditCard,
    title: { ru: 'Оплата', en: 'Payment' },
    text: {
      ru: 'Доступна оплата при получении и онлайн-оплата через платёжных провайдеров. Магазин не хранит данные банковских карт. В тестовом режиме реальные списания не производятся.',
      en: 'Payment on delivery and online payment via payment providers are available. The store never stores card data. In test mode no real charges are made.',
    },
  },
  {
    icon: RotateCcw,
    title: { ru: 'Возврат и обмен', en: 'Returns and exchanges' },
    text: {
      ru: 'Возврат и обмен товара осуществляются в соответствии с законодательством Республики Узбекистан о защите прав потребителей. Сроки и условия возврата уточняйте в разделе «Гарантия и возврат» или у службы поддержки.',
      en: 'Returns and exchanges follow the consumer protection law of the Republic of Uzbekistan. See "Warranty & Returns" or contact support for timeframes and conditions.',
    },
  },
  {
    icon: FileText,
    title: { ru: 'Доставка', en: 'Delivery' },
    text: {
      ru: 'Стоимость и сроки доставки указываются при оформлении заказа и в разделе «Доставка и оплата». Срок может измениться по независящим от магазина причинам — мы сообщим об этом заранее.',
      en: 'Delivery cost and timing are shown at checkout and on the "Delivery & Payment" page. Timing may change for reasons beyond our control — we will let you know in advance.',
    },
  },
];

export default async function TermsPage({ params }: TermsPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <h1 className={styles.title}>{locale === 'ru' ? 'Условия продажи' : 'Terms of Sale'}</h1>

      <div className={styles.infoGrid}>
        {sections.map(({ icon: Icon, title, text }) => (
          <div key={title.en} className={styles.card}>
            <div className={styles.cardHeader}>
              <Icon size={24} className={styles.icon} />
              <h3>{title[locale]}</h3>
            </div>
            <p>{text[locale]}</p>
          </div>
        ))}
      </div>

      <p style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2rem' }}>
        <AlertTriangle size={16} />
        {locale === 'ru'
          ? 'Редакция-черновик. Окончательный текст утверждается владельцем магазина.'
          : 'Draft version. The final text is approved by the store owner.'}
      </p>
    </div>
  );
}

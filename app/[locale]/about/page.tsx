import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Award, Zap, Building2 } from 'lucide-react';
import { Locale } from '@/lib/i18n';
import styles from '../delivery/info.module.css';

interface AboutPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === 'en' ? 'About' : 'О магазине' };
}

export default async function AboutPage({ params }: AboutPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const ru = locale === 'ru';

  const points = [
    {
      icon: Award,
      title: ru ? '100% оригинальная техника' : '100% genuine devices',
      text: ru
        ? 'Прямые поставки от авторизованных дистрибьюторов Apple, Samsung, Dyson, Sony, ASUS. У каждого устройства официальный серийный номер и сертификация.'
        : 'Direct supply from authorised Apple, Samsung, Dyson, Sony and ASUS distributors. Every device has a verified serial number and certification.',
    },
    {
      icon: ShieldCheck,
      title: ru ? 'Гарантия и сервис 1 год' : '1-year official warranty',
      text: ru
        ? 'Официальный гарантийный талон и чек к каждой покупке. Обслуживание в авторизованных сервисных центрах Ташкента.'
        : 'An official warranty card and receipt with every order. Service at certified centres in Tashkent.',
    },
    {
      icon: Zap,
      title: ru ? 'Собственная доставка' : 'In-house delivery',
      text: ru
        ? 'Экспресс-доставка по Ташкенту за 2–3 часа и доставка во все регионы за 24–48 часов.'
        : 'Express courier across Tashkent in 2–3 hours, and 24–48 hours to every region.',
    },
    {
      icon: Building2,
      title: ru ? 'Шоурум' : 'Showroom',
      text: ru
        ? 'Шоурум в центре Ташкента: перед покупкой можно протестировать новинки и получить консультацию.'
        : 'A showroom in central Tashkent where you can try the latest devices and get expert advice.',
    },
  ];

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <header style={{ paddingTop: 'clamp(2rem, 5vw, 3.5rem)' }}>
        <span className="eyebrow">{ru ? 'О магазине' : 'About us'}</span>
        <h1 className={styles.title} style={{ paddingTop: '0.75rem' }}>
          {ru ? 'Технологии для вашего комфорта.' : 'Technology for your comfort.'}
        </h1>
        <p className={styles.lead}>
          {ru
            ? 'VOLT STORE — магазин флагманской электроники, гаджетов и умной техники для дома в Узбекистане. Мы продаём только то, за что можем поручиться.'
            : 'VOLT STORE is a retailer of flagship electronics, gadgets and smart home tech in Uzbekistan. We only sell what we can stand behind.'}
        </p>
      </header>

      <div className={styles.infoGrid}>
        {points.map(({ icon: Icon, title, text }, i) => (
          <div key={title} className={styles.card} data-reveal style={{ ['--reveal-delay' as string]: `${i * 70}ms` }}>
            <div className={styles.cardHeader}>
              <Icon size={24} className={styles.icon} />
              <h3>{title}</h3>
            </div>
            <p>{text}</p>
          </div>
        ))}
      </div>

      <section className={styles.cta} data-reveal>
        <h2>{ru ? 'Подберём технику под ваши задачи.' : 'Let’s find the right device for you.'}</h2>
        <Link href={`/${locale}/catalog`} className={styles.ctaLink}>
          {ru ? 'Перейти в каталог' : 'Shop the catalog'}
        </Link>
      </section>
    </div>
  );
}

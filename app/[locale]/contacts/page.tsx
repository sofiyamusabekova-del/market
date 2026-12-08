import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Phone, Mail, MapPin, Clock, Navigation, ArrowRight } from 'lucide-react';
import { Locale } from '@/lib/i18n';
import { storeInfo } from '@/lib/store-info';
import { buttonClassName } from '@/components/ui/Button';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { ContactForm } from './ContactForm';
import styles from './contacts.module.css';
import { pageMetadata } from '@/lib/seo';

interface ContactsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: ContactsPageProps): Promise<Metadata> {
  const locale: Locale = (await params).locale === 'en' ? 'en' : 'ru';
  return pageMetadata({
    locale,
    path: '/contacts',
    title: locale === 'en' ? 'Contacts' : 'Контакты',
    description:
      locale === 'en'
        ? 'VOLT STORE phone, email, showroom address and opening hours.'
        : 'Телефон, e-mail, адрес шоурума и часы работы VOLT STORE.',
  });
}

export default async function ContactsPage({ params }: ContactsPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const ru = locale === 'ru';
  const routeUrl = `https://yandex.uz/maps/?text=${encodeURIComponent(storeInfo.mapQuery)}`;

  return (
    <div className="container" style={{ paddingTop: '1.5rem', paddingBottom: 'var(--section-y)' }}>
      <Breadcrumbs
        label={ru ? 'Навигация' : 'Breadcrumb'}
        items={[{ label: ru ? 'Главная' : 'Home', href: `/${locale}` }, { label: ru ? 'Контакты' : 'Contacts' }]}
      />

      <header className={styles.head}>
        <span className="eyebrow">{ru ? 'Контакты' : 'Contacts'}</span>
        <h1 className={styles.title}>{ru ? 'Мы на связи' : 'Get in touch'}</h1>
        <p className={styles.lead}>
          {ru
            ? 'Поможем выбрать технику, расскажем о заказе и доставке. Быстрее всего — по телефону.'
            : 'We’ll help you choose, and answer questions about orders and delivery. Calling is fastest.'}
        </p>
        <div className={styles.actions}>
          <a href={storeInfo.phoneHref} className={buttonClassName({ variant: 'primary', size: 'lg' })}>
            <Phone size={18} aria-hidden="true" />
            {ru ? 'Позвонить' : 'Call'}
          </a>
          <a href={`mailto:${storeInfo.email}`} className={buttonClassName({ variant: 'outline', size: 'lg' })}>
            <Mail size={18} aria-hidden="true" />
            {ru ? 'Написать на почту' : 'Email us'}
          </a>
          {/* Social links appear here automatically once added to lib/store-info.ts (TODO(owner)) */}
          {storeInfo.socials.map((s) => (
            <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" className={buttonClassName({ variant: 'outline', size: 'lg' })}>
              {s.label}
            </a>
          ))}
        </div>
      </header>

      <ul className={styles.cards}>
        <li className={styles.card}>
          <Phone size={22} strokeWidth={1.5} className={styles.icon} aria-hidden="true" />
          <h2>{ru ? 'Телефон' : 'Phone'}</h2>
          <a href={storeInfo.phoneHref} className={styles.big}>
            {storeInfo.phone}
          </a>
          <p>{storeInfo.hours.support[locale]}</p>
        </li>

        <li className={styles.card}>
          <Mail size={22} strokeWidth={1.5} className={styles.icon} aria-hidden="true" />
          <h2>E-mail</h2>
          <a href={`mailto:${storeInfo.email}`} className={styles.big}>
            {storeInfo.email}
          </a>
          <p>
            {ru ? 'Оптовые и корпоративные заказы: ' : 'Wholesale and corporate: '}
            <a href={`mailto:${storeInfo.salesEmail}`}>{storeInfo.salesEmail}</a>
          </p>
        </li>

        <li className={styles.card}>
          <MapPin size={22} strokeWidth={1.5} className={styles.icon} aria-hidden="true" />
          <h2>{ru ? 'Шоурум и самовывоз' : 'Showroom and pickup'}</h2>
          <p className={styles.big}>{storeInfo.address[locale]}</p>
          <p>{storeInfo.landmark[locale]}</p>
          {/* Map and route only for a confirmed address (TODO(owner): confirm 107Б vs 42) */}
          {storeInfo.addressConfirmed && (
            <a href={routeUrl} target="_blank" rel="noopener noreferrer" className={styles.route}>
              <Navigation size={16} aria-hidden="true" />
              {ru ? 'Построить маршрут' : 'Get directions'}
            </a>
          )}
        </li>

        <li className={styles.card}>
          <Clock size={22} strokeWidth={1.5} className={styles.icon} aria-hidden="true" />
          <h2>{ru ? 'Часы работы' : 'Opening hours'}</h2>
          <p className={styles.hours}>{storeInfo.hours.showroom[locale]}</p>
          <p className={styles.hours}>{storeInfo.hours.support[locale]}</p>
        </li>
      </ul>

      <section className={styles.formSection} aria-labelledby="contact-form-title">
        <div className={styles.formIntro}>
          <h2 id="contact-form-title">{ru ? 'Напишите нам' : 'Write to us'}</h2>
          <p>
            {ru
              ? 'Опишите вопрос — ответим по телефону или на почту. Про сроки доставки, оплату и возврат быстрее прочитать здесь:'
              : 'Describe your question and we’ll reply by phone or email. Delivery, payment and returns are covered here:'}
          </p>
          <ul className={styles.helpLinks}>
            <li>
              <Link href={`/${locale}/delivery`}>
                {ru ? 'Доставка и оплата' : 'Delivery and payment'} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/warranty`}>
                {ru ? 'Гарантия и возврат' : 'Warranty and returns'} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/about#about-faq`}>
                {ru ? 'Частые вопросы' : 'FAQ'} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </div>
        <ContactForm locale={locale} />
      </section>
    </div>
  );
}

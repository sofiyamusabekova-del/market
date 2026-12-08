import React from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import styles from './Footer.module.css';
import { Logo } from './Header';
import { Locale } from '@/lib/i18n';
import { Category } from '@/types';
import { storeInfo } from '@/lib/store-info';
import ruMsg from '@/messages/ru.json';
import enMsg from '@/messages/en.json';

interface FooterProps {
  locale: Locale;
  categories: Category[];
}

export const Footer: React.FC<FooterProps> = ({ locale, categories }) => {
  const t = locale === 'ru' ? ruMsg.footer : enMsg.footer;
  const ru = locale === 'ru';
  const year = new Date().getFullYear();

  const company = [
    { href: `/${locale}/about`, label: t.about },
    { href: `/${locale}/contacts`, label: ru ? 'Контакты' : 'Contacts' },
  ];
  const support = [
    { href: `/${locale}/delivery`, label: t.delivery },
    { href: `/${locale}/warranty`, label: t.warranty },
    { href: `/${locale}/terms`, label: ru ? 'Условия продажи' : 'Terms of Sale' },
    { href: `/${locale}/privacy`, label: t.privacy },
  ];

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.main}`}>
        <div className={styles.brand}>
          <Logo locale={locale} className={styles.logo} />
          <p className={styles.tagline}>{t.tagline}</p>
          {storeInfo.socials.length > 0 && (
            <ul className={styles.socials}>
              {storeInfo.socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav className={styles.col} aria-label={ru ? 'Каталог' : 'Catalog'}>
          <h2 className={styles.colTitle}>{ru ? 'Каталог' : 'Catalog'}</h2>
          <ul>
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/${locale}/catalog/${c.slug}`}>{c.name[locale]}</Link>
              </li>
            ))}
            <li>
              <Link href={`/${locale}/catalog`} className={styles.strong}>
                {ru ? 'Весь каталог' : 'All products'}
              </Link>
            </li>
          </ul>
        </nav>

        <nav className={styles.col} aria-label={ru ? 'Компания и помощь' : 'Company and help'}>
          <h2 className={styles.colTitle}>{ru ? 'Компания' : 'Company'}</h2>
          <ul>
            {company.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
          <h2 className={`${styles.colTitle} ${styles.colTitleGap}`}>{t.buyerGuide}</h2>
          <ul>
            {support.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.col}>
          <h2 className={styles.colTitle}>{ru ? 'Связаться' : 'Get in touch'}</h2>
          <ul className={styles.contacts}>
            <li>
              <Phone size={16} aria-hidden="true" />
              <a href={storeInfo.phoneHref} className={styles.strong}>
                {storeInfo.phone}
              </a>
            </li>
            <li>
              <Mail size={16} aria-hidden="true" />
              <a href={`mailto:${storeInfo.email}`}>{storeInfo.email}</a>
            </li>
            <li>
              <MapPin size={16} aria-hidden="true" />
              <span>{storeInfo.address[locale]}</span>
            </li>
            <li>
              <Clock size={16} aria-hidden="true" />
              <span className={styles.hours}>
                <span>{storeInfo.hours.showroom[locale]}</span>
                <span>{storeInfo.hours.support[locale]}</span>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className={`container ${styles.bottom}`}>
        <span>
          © {year} VOLT STORE. {t.rights}
        </span>
        <span>{ru ? 'Цены указаны в сумах.' : 'Prices in UZS.'}</span>
      </div>
    </footer>
  );
};

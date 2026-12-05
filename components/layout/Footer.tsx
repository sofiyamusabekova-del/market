import React from 'react';
import Link from 'next/link';
import styles from './Footer.module.css';
import { Locale } from '@/lib/i18n';
import { Category } from '@/types';
import ruMsg from '@/messages/ru.json';
import enMsg from '@/messages/en.json';

interface FooterProps {
  locale: Locale;
  categories: Category[];
}

export const Footer: React.FC<FooterProps> = ({ locale, categories }) => {
  const t = locale === 'ru' ? ruMsg.footer : enMsg.footer;
  const ru = locale === 'ru';

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.main}`}>
        <div className={styles.brand}>
          <Link href={`/${locale}`} className={styles.logo}>
            <span>VOLT</span>STORE
          </Link>
          <p className={styles.tagline}>{t.tagline}</p>
        </div>

        <nav className={styles.col} aria-label={ru ? 'Каталог' : 'Catalog'}>
          <h4 className={styles.colTitle}>{ru ? 'Каталог' : 'Catalog'}</h4>
          <ul>
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/${locale}/catalog/${c.slug}`}>{c.name[locale]}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className={styles.col} aria-label={t.buyerGuide}>
          <h4 className={styles.colTitle}>{t.buyerGuide}</h4>
          <ul>
            <li><Link href={`/${locale}/about`}>{t.about}</Link></li>
            <li><Link href={`/${locale}/delivery`}>{t.delivery}</Link></li>
            <li><Link href={`/${locale}/warranty`}>{t.warranty}</Link></li>
            <li><Link href={`/${locale}/privacy`}>{t.privacy}</Link></li>
            <li><Link href={`/${locale}/terms`}>{ru ? 'Условия продажи' : 'Terms of Sale'}</Link></li>
          </ul>
        </nav>

        <div className={styles.col}>
          <h4 className={styles.colTitle}>{ru ? 'Контакты' : 'Contacts'}</h4>
          <ul>
            <li><a href="tel:+998712000000" className={styles.strong}>+998 (71) 200-00-00</a></li>
            <li><a href="mailto:support@voltstore.uz">support@voltstore.uz</a></li>
            <li className={styles.muted}>
              {ru ? 'Ташкент, ул. Амира Темура, 107Б' : 'Tashkent, 107B Amir Temur St.'}
            </li>
            <li className={styles.muted}>{ru ? 'Ежедневно 10:00–22:00' : 'Daily 10:00–22:00'}</li>
            <li><Link href={`/${locale}/contacts`}>{ru ? 'Все контакты →' : 'All contacts →'}</Link></li>
          </ul>
        </div>
      </div>

      <div className={`container ${styles.bottom}`}>
        <span>© {new Date().getFullYear()} VoltStore. {t.rights}</span>
        <span className={styles.muted}>
          {ru ? 'Цены указаны в сумах и обновляются на сервере.' : 'Prices in UZS, synchronised by the server.'}
        </span>
      </div>
    </footer>
  );
};

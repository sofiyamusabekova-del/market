'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, ShoppingBag, Heart, GitCompareArrows, Menu, X, ArrowRight, ChevronDown } from 'lucide-react';
import styles from './Header.module.css';
import { Locale } from '@/lib/i18n';
import { Category } from '@/types';
import { useStore } from '@/lib/store';
import { AuthModal } from './AuthModal';

interface HeaderProps {
  locale: Locale;
  categories: Category[];
}

export const Header: React.FC<HeaderProps> = ({ locale, categories }) => {
  const ru = locale === 'ru';
  const pathname = usePathname();
  const router = useRouter();
  const { favorites, compareList, cartCount, mounted } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const catalogCloseTimer = useRef<number | undefined>(undefined);

  const switchLocale: Locale = ru ? 'en' : 'ru';
  // Keep the visitor on the same page when switching language
  const switchHref = pathname.replace(/^\/(ru|en)(?=\/|$)/, `/${switchLocale}`) || `/${switchLocale}`;

  const nav = [
    { href: `/${locale}`, label: ru ? 'Главная' : 'Home', exact: true },
    { href: `/${locale}/catalog`, label: ru ? 'Каталог' : 'Catalog', mega: true },
    { href: `/${locale}#offers`, label: ru ? 'Акции' : 'Offers' },
    { href: `/${locale}/about`, label: ru ? 'О магазине' : 'About' },
    { href: `/${locale}/contacts`, label: ru ? 'Контакты' : 'Contacts' },
  ];

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : !href.includes('#') && pathname.startsWith(href);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close every overlay on navigation
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setCatalogOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMenuOpen(false);
        setCatalogOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/${locale}/catalog?q=${encodeURIComponent(q)}` : `/${locale}/catalog`);
    setSearchOpen(false);
    setMenuOpen(false);
  };

  const openCatalog = () => {
    window.clearTimeout(catalogCloseTimer.current);
    setCatalogOpen(true);
  };
  const closeCatalogSoon = () => {
    catalogCloseTimer.current = window.setTimeout(() => setCatalogOpen(false), 120);
  };

  // Counts come from localStorage: render them only after hydration to avoid mismatches
  const favCount = mounted ? favorites.length : 0;
  const compareCount = mounted ? compareList.length : 0;
  const bagCount = mounted ? cartCount : 0;

  return (
    <>
      <header className={`${styles.header} ${scrolled || searchOpen || catalogOpen ? styles.scrolled : ''}`}>
        <div className={`container ${styles.inner}`}>
          <Link href={`/${locale}`} className={styles.logo} aria-label="VOLTSTORE">
            <span className={styles.logoMark}>VOLT</span>STORE
          </Link>

          <nav className={styles.nav} aria-label={ru ? 'Основная навигация' : 'Main navigation'}>
            {nav.map((item) =>
              item.mega ? (
                <div
                  key={item.href}
                  className={styles.navItemWrap}
                  onMouseEnter={openCatalog}
                  onMouseLeave={closeCatalogSoon}
                >
                  <Link
                    href={item.href}
                    className={`${styles.navLink} ${isActive(item.href) ? styles.navActive : ''}`}
                    aria-expanded={catalogOpen}
                    onFocus={openCatalog}
                  >
                    {item.label}
                    <ChevronDown size={14} className={styles.chevron} />
                  </Link>
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.navLink} ${isActive(item.href, item.exact) ? styles.navActive : ''}`}
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={ru ? 'Поиск' : 'Search'}
              aria-expanded={searchOpen}
            >
              <Search size={19} strokeWidth={1.75} />
            </button>

            <Link
              href={`/${locale}/compare`}
              className={`${styles.iconBtn} ${styles.hideMobile}`}
              aria-label={ru ? 'Сравнение' : 'Compare'}
              title={ru ? 'Сравнение' : 'Compare'}
            >
              <GitCompareArrows size={19} strokeWidth={1.75} />
              {compareCount > 0 && <span className={styles.dot}>{compareCount}</span>}
            </Link>

            <Link
              href={`/${locale}/favorites`}
              className={`${styles.iconBtn} ${styles.hideMobile}`}
              aria-label={ru ? 'Избранное' : 'Favorites'}
              title={ru ? 'Избранное' : 'Favorites'}
            >
              <Heart size={19} strokeWidth={1.75} />
              {favCount > 0 && <span className={styles.dot}>{favCount}</span>}
            </Link>

            <div className={styles.hideMobile}>
              <AuthModal locale={locale} />
            </div>

            <Link href={switchHref} className={`${styles.lang} ${styles.hideMobile}`} hrefLang={switchLocale}>
              {switchLocale.toUpperCase()}
            </Link>

            <Link
              href={`/${locale}/cart`}
              className={styles.cart}
              aria-label={`${ru ? 'Корзина' : 'Bag'}: ${bagCount}`}
            >
              <ShoppingBag size={17} strokeWidth={2} />
              <span key={bagCount} className={styles.cartCount}>
                {bagCount}
              </span>
            </Link>

            <button
              type="button"
              className={`${styles.iconBtn} ${styles.burger}`}
              onClick={() => setMenuOpen(true)}
              aria-label={ru ? 'Открыть меню' : 'Open menu'}
            >
              <Menu size={22} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Mega menu */}
        <div
          className={`${styles.mega} ${catalogOpen ? styles.megaOpen : ''}`}
          onMouseEnter={openCatalog}
          onMouseLeave={closeCatalogSoon}
          aria-hidden={!catalogOpen}
        >
          <div className={`container ${styles.megaInner}`}>
            <div className={styles.megaIntro}>
              <span className="eyebrow">{ru ? 'Каталог' : 'Catalog'}</span>
              <p>{ru ? 'Оригинальная техника с официальной гарантией.' : 'Genuine devices with official warranty.'}</p>
              <Link href={`/${locale}/catalog`} className={styles.megaAll} tabIndex={catalogOpen ? 0 : -1}>
                {ru ? 'Весь каталог' : 'Browse all'} <ArrowRight size={15} />
              </Link>
            </div>
            <ul className={styles.megaList}>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/${locale}/catalog/${c.slug}`}
                    className={styles.megaLink}
                    tabIndex={catalogOpen ? 0 : -1}
                    onBlur={closeCatalogSoon}
                    onFocus={openCatalog}
                  >
                    <span>{c.name[locale]}</span>
                    <small>{c.itemCount}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Search drawer */}
        <div className={`${styles.search} ${searchOpen ? styles.searchOpen : ''}`} aria-hidden={!searchOpen}>
          <form className={`container ${styles.searchForm}`} onSubmit={submitSearch} role="search">
            <Search size={22} strokeWidth={1.75} className={styles.searchIcon} />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ru ? 'Поиск: iPhone, MacBook, наушники…' : 'Search: iPhone, MacBook, headphones…'}
              className={styles.searchInput}
              tabIndex={searchOpen ? 0 : -1}
              aria-label={ru ? 'Поиск по каталогу' : 'Search the catalog'}
            />
            <button type="submit" className={styles.searchSubmit} tabIndex={searchOpen ? 0 : -1}>
              {ru ? 'Найти' : 'Search'}
            </button>
          </form>
        </div>
      </header>

      {(searchOpen || catalogOpen) && (
        <div
          className={styles.scrim}
          onClick={() => {
            setSearchOpen(false);
            setCatalogOpen(false);
          }}
        />
      )}

      {/* Mobile menu */}
      <div className={`${styles.sheet} ${menuOpen ? styles.sheetOpen : ''}`} aria-hidden={!menuOpen}>
        <div className={styles.sheetTop}>
          <Link href={`/${locale}`} className={styles.logo}>
            <span className={styles.logoMark}>VOLT</span>STORE
          </Link>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setMenuOpen(false)}
            aria-label={ru ? 'Закрыть меню' : 'Close menu'}
          >
            <X size={22} strokeWidth={1.75} />
          </button>
        </div>

        <form className={styles.sheetSearch} onSubmit={submitSearch} role="search">
          <Search size={18} strokeWidth={1.75} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ru ? 'Поиск по каталогу' : 'Search the catalog'}
            aria-label={ru ? 'Поиск по каталогу' : 'Search the catalog'}
          />
        </form>

        <nav className={styles.sheetNav}>
          {nav.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.sheetCats}>
          <span className="eyebrow">{ru ? 'Категории' : 'Categories'}</span>
          {categories.map((c) => (
            <Link key={c.id} href={`/${locale}/catalog/${c.slug}`} onClick={() => setMenuOpen(false)}>
              {c.name[locale]}
            </Link>
          ))}
        </div>

        <div className={styles.sheetFoot}>
          <Link href={`/${locale}/favorites`} onClick={() => setMenuOpen(false)}>
            <Heart size={18} strokeWidth={1.75} /> {ru ? 'Избранное' : 'Favorites'}
            {favCount > 0 && <span className={styles.sheetCount}>{favCount}</span>}
          </Link>
          <Link href={`/${locale}/compare`} onClick={() => setMenuOpen(false)}>
            <GitCompareArrows size={18} strokeWidth={1.75} /> {ru ? 'Сравнение' : 'Compare'}
            {compareCount > 0 && <span className={styles.sheetCount}>{compareCount}</span>}
          </Link>
          <div className={styles.sheetRow}>
            <AuthModal locale={locale} />
            <Link href={switchHref} className={styles.lang} hrefLang={switchLocale}>
              {switchLocale === 'en' ? 'English' : 'Русский'}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

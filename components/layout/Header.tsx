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

export const Logo: React.FC<{ locale: Locale; className?: string; onClick?: () => void }> = ({
  locale,
  className = '',
  onClick,
}) => (
  <Link href={`/${locale}`} className={`${styles.logo} ${className}`} aria-label="VOLT STORE" onClick={onClick}>
    <span className={styles.logoMark} aria-hidden="true">
      VOLT
    </span>
    <span className={styles.logoWord} aria-hidden="true">
      STORE
    </span>
  </Link>
);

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
  const burgerRef = useRef<HTMLButtonElement>(null);
  const sheetCloseRef = useRef<HTMLButtonElement>(null);
  const catalogCloseTimer = useRef<number | undefined>(undefined);
  const wasMenuOpen = useRef(false);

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

  // Mobile sheet: lock page scroll, move focus in on open and back to the burger on close
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    if (menuOpen) {
      sheetCloseRef.current?.focus();
    } else if (wasMenuOpen.current) {
      burgerRef.current?.focus();
    }
    wasMenuOpen.current = menuOpen;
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

  // The sheet is a full-screen overlay on phones; close it if the window grows to desktop width
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 961px)');
    const onChange = () => mq.matches && setMenuOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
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
    setSearchOpen(false);
    setCatalogOpen(true);
  };
  const closeCatalogSoon = () => {
    catalogCloseTimer.current = window.setTimeout(() => setCatalogOpen(false), 120);
  };
  const closeMenu = () => setMenuOpen(false);

  // Counts come from localStorage: render them only after hydration to avoid mismatches
  const favCount = mounted ? favorites.length : 0;
  const compareCount = mounted ? compareList.length : 0;
  const bagCount = mounted ? cartCount : 0;

  return (
    <>
      <header className={`${styles.header} ${scrolled || searchOpen || catalogOpen ? styles.scrolled : ''}`}>
        <div className={`container ${styles.inner}`}>
          <Logo locale={locale} />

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
                    aria-controls="header-catalog-menu"
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    onFocus={openCatalog}
                  >
                    {item.label}
                    <ChevronDown size={14} className={styles.chevron} aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.navLink} ${isActive(item.href, item.exact) ? styles.navActive : ''}`}
                  aria-current={isActive(item.href, item.exact) ? 'page' : undefined}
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
              onClick={() => {
                setCatalogOpen(false);
                setSearchOpen((v) => !v);
              }}
              aria-label={ru ? 'Поиск' : 'Search'}
              aria-expanded={searchOpen}
              aria-controls="header-search"
            >
              <Search size={19} strokeWidth={1.75} />
            </button>

            <div className={styles.hideMobile}>
              <AuthModal locale={locale} />
            </div>

            <Link
              href={`/${locale}/favorites`}
              className={`${styles.iconBtn} ${styles.hideMobile}`}
              aria-label={`${ru ? 'Избранное' : 'Favorites'}${favCount ? `: ${favCount}` : ''}`}
              title={ru ? 'Избранное' : 'Favorites'}
            >
              <Heart size={19} strokeWidth={1.75} />
              {favCount > 0 && (
                <span className={styles.dot} aria-hidden="true">
                  {favCount}
                </span>
              )}
            </Link>

            {/* Comparison is secondary: the icon appears only once something is being compared */}
            {compareCount > 0 && (
              <Link
                href={`/${locale}/compare`}
                className={`${styles.iconBtn} ${styles.hideMobile}`}
                aria-label={`${ru ? 'Сравнение' : 'Compare'}: ${compareCount}`}
                title={ru ? 'Сравнение' : 'Compare'}
              >
                <GitCompareArrows size={19} strokeWidth={1.75} />
                <span className={styles.dot} aria-hidden="true">
                  {compareCount}
                </span>
              </Link>
            )}

            <Link href={switchHref} className={`${styles.lang} ${styles.hideMobile}`} hrefLang={switchLocale}>
              {switchLocale.toUpperCase()}
            </Link>

            <Link href={`/${locale}/cart`} className={styles.cart} aria-label={`${ru ? 'Корзина' : 'Bag'}: ${bagCount}`}>
              <ShoppingBag size={17} strokeWidth={2} aria-hidden="true" />
              <span key={bagCount} className={`${styles.cartCount} ${bagCount > 0 ? styles.cartCountBump : ''}`} aria-hidden="true">
                {bagCount}
              </span>
            </Link>

            <button
              ref={burgerRef}
              type="button"
              className={`${styles.iconBtn} ${styles.burger}`}
              onClick={() => setMenuOpen(true)}
              aria-label={ru ? 'Открыть меню' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="header-mobile-menu"
            >
              <Menu size={22} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Mega menu */}
        <div
          id="header-catalog-menu"
          className={`${styles.mega} ${catalogOpen ? styles.megaOpen : ''}`}
          onMouseEnter={openCatalog}
          onMouseLeave={closeCatalogSoon}
          inert={!catalogOpen}
        >
          <div className={`container ${styles.megaInner}`}>
            <div className={styles.megaIntro}>
              <span className="eyebrow">{ru ? 'Каталог' : 'Catalog'}</span>
              <p>{ru ? 'Оригинальная техника с официальной гарантией.' : 'Genuine devices with official warranty.'}</p>
              <Link href={`/${locale}/catalog`} className={styles.megaAll}>
                {ru ? 'Весь каталог' : 'Browse all'} <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <ul className={styles.megaList}>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/${locale}/catalog/${c.slug}`}
                    className={styles.megaLink}
                    onBlur={closeCatalogSoon}
                    onFocus={openCatalog}
                  >
                    <span>{c.name[locale]}</span>
                    <ArrowRight size={16} className={styles.megaArrow} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Search drawer */}
        <div id="header-search" className={`${styles.search} ${searchOpen ? styles.searchOpen : ''}`} inert={!searchOpen}>
          <form className={`container ${styles.searchForm}`} onSubmit={submitSearch} role="search">
            <Search size={22} strokeWidth={1.75} className={styles.searchIcon} aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ru ? 'Поиск: iPhone, MacBook, наушники…' : 'Search: iPhone, MacBook, headphones…'}
              className={styles.searchInput}
              aria-label={ru ? 'Поиск по каталогу' : 'Search the catalog'}
              enterKeyHint="search"
            />
            <button type="submit" className={styles.searchSubmit}>
              {ru ? 'Найти' : 'Search'}
            </button>
          </form>
        </div>
      </header>

      {(searchOpen || catalogOpen) && (
        <div
          className={styles.scrim}
          aria-hidden="true"
          onClick={() => {
            setSearchOpen(false);
            setCatalogOpen(false);
          }}
        />
      )}

      {/* Mobile menu */}
      <div
        id="header-mobile-menu"
        className={`${styles.sheet} ${menuOpen ? styles.sheetOpen : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={ru ? 'Меню' : 'Menu'}
        inert={!menuOpen}
      >
        <div className={styles.sheetTop}>
          <Logo locale={locale} onClick={closeMenu} />
          <button
            ref={sheetCloseRef}
            type="button"
            className={styles.iconBtn}
            onClick={closeMenu}
            aria-label={ru ? 'Закрыть меню' : 'Close menu'}
          >
            <X size={22} strokeWidth={1.75} />
          </button>
        </div>

        <form className={styles.sheetSearch} onSubmit={submitSearch} role="search">
          <Search size={18} strokeWidth={1.75} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ru ? 'Поиск по каталогу' : 'Search the catalog'}
            aria-label={ru ? 'Поиск по каталогу' : 'Search the catalog'}
            enterKeyHint="search"
          />
        </form>

        <nav className={styles.sheetNav} aria-label={ru ? 'Основная навигация' : 'Main navigation'}>
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMenu}
              aria-current={isActive(item.href, item.exact) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.sheetCats}>
          <span className="eyebrow">{ru ? 'Категории' : 'Categories'}</span>
          {categories.map((c) => (
            <Link key={c.id} href={`/${locale}/catalog/${c.slug}`} onClick={closeMenu}>
              {c.name[locale]}
            </Link>
          ))}
        </div>

        <div className={styles.sheetFoot}>
          <Link href={`/${locale}/cart`} onClick={closeMenu}>
            <ShoppingBag size={18} strokeWidth={1.75} aria-hidden="true" /> {ru ? 'Корзина' : 'Bag'}
            {bagCount > 0 && <span className={styles.sheetCount}>{bagCount}</span>}
          </Link>
          <Link href={`/${locale}/favorites`} onClick={closeMenu}>
            <Heart size={18} strokeWidth={1.75} aria-hidden="true" /> {ru ? 'Избранное' : 'Favorites'}
            {favCount > 0 && <span className={styles.sheetCount}>{favCount}</span>}
          </Link>
          <Link href={`/${locale}/compare`} onClick={closeMenu}>
            <GitCompareArrows size={18} strokeWidth={1.75} aria-hidden="true" /> {ru ? 'Сравнение' : 'Compare'}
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

'use client';

import React from 'react';
import Link from 'next/link';
import styles from './CatalogView.module.css';
import { Product, Category } from '@/types';
import { Locale, formatPrice } from '@/lib/i18n';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { useSearchParams, usePathname } from 'next/navigation';
import { SlidersHorizontal, Search, X } from 'lucide-react';

interface CatalogViewProps {
  /** Whole catalogue: category pages filter it themselves so counts stay correct */
  products: Product[];
  categories: Category[];
  locale: Locale;
  currentCategorySlug?: string;
}

const PAGE_SIZE = 12;
const SORTS = ['popular', 'new', 'price_asc', 'price_desc', 'rating'] as const;
type Sort = (typeof SORTS)[number];

const getBrand = (p: Product) =>
  p.attributes.find((a) => a.name.ru === 'Бренд' || a.name.en === 'Brand')?.value.ru ?? '';

export const CatalogView: React.FC<CatalogViewProps> = ({ products, categories, locale, currentCategorySlug }) => {
  const ru = locale === 'ru';
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ── URL state (shareable, survives reload and "back" from a product page) ──
  const searchQuery = searchParams.get('q') || '';
  const sortParam = searchParams.get('sort') as Sort | null;
  const sortBy: Sort = sortParam && SORTS.includes(sortParam) ? sortParam : 'popular';
  const selectedBrands = React.useMemo(
    () => (searchParams.get('brand') || '').split(',').filter(Boolean),
    [searchParams]
  );
  const priceMin = searchParams.get('min') || '';
  const priceMax = searchParams.get('max') || '';
  const inStockOnly = searchParams.get('stock') === '1';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const setParams = React.useCallback(
    (changes: Record<string, string>, { keepPage = false } = {}) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      // Any filter change starts the list from the top
      if (!keepPage) params.delete('page');
      const qs = params.toString();
      // Filtering happens in the browser, so the URL is updated without a server round trip
      // (Next.js syncs useSearchParams with history.replaceState). replace, not push: typing
      // or ticking filters must not flood the browser history.
      window.history.replaceState(null, '', qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname, searchParams]
  );

  // ── Search and price inputs: local state, URL updated after a pause ──
  const [searchInput, setSearchInput] = React.useState(searchQuery);
  const [minInput, setMinInput] = React.useState(priceMin);
  const [maxInput, setMaxInput] = React.useState(priceMax);

  // Keep inputs in sync when the URL changes from outside (header search, tag removal, reset)
  React.useEffect(() => setSearchInput(searchQuery), [searchQuery]);
  React.useEffect(() => setMinInput(priceMin), [priceMin]);
  React.useEffect(() => setMaxInput(priceMax), [priceMax]);

  React.useEffect(() => {
    if (searchInput.trim() === searchQuery) return;
    const id = window.setTimeout(() => setParams({ q: searchInput.trim() }), 300);
    return () => window.clearTimeout(id);
  }, [searchInput, searchQuery, setParams]);

  React.useEffect(() => {
    if (minInput === priceMin && maxInput === priceMax) return;
    const id = window.setTimeout(() => setParams({ min: minInput, max: maxInput }), 500);
    return () => window.clearTimeout(id);
  }, [minInput, maxInput, priceMin, priceMax, setParams]);

  // ── Data ──
  const scope = React.useMemo(
    () => (currentCategorySlug ? products.filter((p) => p.categorySlug === currentCategorySlug) : products),
    [products, currentCategorySlug]
  );

  // Real counts per category (the stored itemCount values are not reliable)
  const categoryCounts = React.useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => map.set(p.categorySlug, (map.get(p.categorySlug) ?? 0) + 1));
    return map;
  }, [products]);

  const brands = React.useMemo(
    () => Array.from(new Set(scope.map(getBrand).filter(Boolean))).sort((a, b) => a.localeCompare(b)),
    [scope]
  );

  const filtered = React.useMemo(() => {
    const q = searchQuery.toLowerCase();
    const min = priceMin ? Number(priceMin) : null;
    const max = priceMax ? Number(priceMax) : null;
    return scope.filter((p) => {
      if (q) {
        const hay = `${p.title.ru} ${p.title.en} ${getBrand(p)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedBrands.length && !selectedBrands.includes(getBrand(p))) return false;
      if (min !== null && p.price < min) return false;
      if (max !== null && p.price > max) return false;
      if (inStockOnly && !p.inStock) return false;
      return true;
    });
  }, [scope, searchQuery, selectedBrands, priceMin, priceMax, inStockOnly]);

  const sorted = React.useMemo(() => {
    const list = [...filtered];
    switch (sortBy) {
      case 'price_asc':
        return list.sort((a, b) => a.price - b.price);
      case 'price_desc':
        return list.sort((a, b) => b.price - a.price);
      case 'rating':
        return list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      case 'new':
        return list.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew) || b.reviewCount - a.reviewCount);
      default:
        return list.sort((a, b) => Number(!!b.isBestseller) - Number(!!a.isBestseller) || b.reviewCount - a.reviewCount);
    }
  }, [filtered, sortBy]);

  // "Loading" = the search text is waiting for its debounce to apply
  const isPending = searchInput.trim() !== searchQuery;

  const visible = sorted.slice(0, page * PAGE_SIZE);
  const hasMore = visible.length < sorted.length;

  // ── Active filter tags ──
  const tags: { key: string; label: string; remove: () => void }[] = [];
  if (searchQuery) tags.push({ key: 'q', label: `«${searchQuery}»`, remove: () => setParams({ q: '' }) });
  selectedBrands.forEach((b) =>
    tags.push({
      key: `brand-${b}`,
      label: b,
      remove: () => setParams({ brand: selectedBrands.filter((x) => x !== b).join(',') }),
    })
  );
  if (priceMin || priceMax) {
    const label = [
      priceMin ? `${ru ? 'от' : 'from'} ${formatPrice(Number(priceMin), locale)}` : '',
      priceMax ? `${ru ? 'до' : 'to'} ${formatPrice(Number(priceMax), locale)}` : '',
    ]
      .filter(Boolean)
      .join(' ');
    tags.push({ key: 'price', label, remove: () => setParams({ min: '', max: '' }) });
  }
  if (inStockOnly) tags.push({ key: 'stock', label: ru ? 'В наличии' : 'In stock', remove: () => setParams({ stock: '' }) });

  const filterCount = selectedBrands.length + (priceMin || priceMax ? 1 : 0) + (inStockOnly ? 1 : 0);
  // Reset keeps the chosen sort: it is a preference, not a filter
  const clearAll = () => setParams({ q: '', brand: '', min: '', max: '', stock: '' });

  const toggleBrand = (brand: string) =>
    setParams({
      brand: (selectedBrands.includes(brand)
        ? selectedBrands.filter((b) => b !== brand)
        : [...selectedBrands, brand]
      ).join(','),
    });

  // ── Mobile filter drawer ──
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const wasOpen = React.useRef(false);

  React.useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
      closeRef.current?.focus();
    } else if (wasOpen.current) {
      document.body.style.overflow = '';
      toggleRef.current?.focus();
    }
    wasOpen.current = drawerOpen;
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawerOpen(false);
    const mq = window.matchMedia('(min-width: 901px)');
    const onWide = () => mq.matches && setDrawerOpen(false);
    window.addEventListener('keydown', onKey);
    mq.addEventListener('change', onWide);
    return () => {
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onWide);
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  // On desktop the sidebar is always visible; `inert` only applies to the closed mobile drawer
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const filtersPanel = (
    <>
      <div className={styles.filterBlock}>
        <h2 className={styles.filterTitle}>{ru ? 'Категории' : 'Categories'}</h2>
        <nav className={styles.categoryLinks} aria-label={ru ? 'Категории' : 'Categories'}>
          <Link
            href={`/${locale}/catalog`}
            className={`${styles.catLink} ${!currentCategorySlug ? styles.catLinkActive : ''}`}
            aria-current={!currentCategorySlug ? 'page' : undefined}
          >
            <span>{ru ? 'Все категории' : 'All categories'}</span>
            <span className={styles.catCount}>{products.length}</span>
          </Link>
          {categories
            .filter((c) => categoryCounts.get(c.slug))
            .map((c) => (
              <Link
                key={c.id}
                href={`/${locale}/catalog/${c.slug}`}
                className={`${styles.catLink} ${currentCategorySlug === c.slug ? styles.catLinkActive : ''}`}
                aria-current={currentCategorySlug === c.slug ? 'page' : undefined}
              >
                <span>{c.name[locale]}</span>
                <span className={styles.catCount}>{categoryCounts.get(c.slug)}</span>
              </Link>
            ))}
        </nav>
      </div>

      {brands.length > 1 && (
        <fieldset className={styles.filterBlock}>
          <legend className={styles.filterTitle}>{ru ? 'Бренд' : 'Brand'}</legend>
          <div className={styles.brandList}>
            {brands.map((brand) => (
              <label key={brand} className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                />
                <span>{brand}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className={styles.filterBlock}>
        <legend className={styles.filterTitle}>{ru ? 'Цена, сум' : 'Price, UZS'}</legend>
        <div className={styles.priceInputs}>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={ru ? 'От' : 'Min'}
            aria-label={ru ? 'Цена от' : 'Minimum price'}
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            className={styles.priceField}
          />
          <span className={styles.priceDash} aria-hidden="true">
            —
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={ru ? 'До' : 'Max'}
            aria-label={ru ? 'Цена до' : 'Maximum price'}
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            className={styles.priceField}
          />
        </div>
      </fieldset>

      <fieldset className={styles.filterBlock}>
        <legend className={styles.filterTitle}>{ru ? 'Наличие' : 'Availability'}</legend>
        <label className={styles.switchLabel}>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setParams({ stock: e.target.checked ? '1' : '' })}
          />
          <span>{ru ? 'Только в наличии' : 'In stock only'}</span>
        </label>
      </fieldset>
    </>
  );

  const resultsLabel = ru ? `Найдено товаров: ${sorted.length}` : `Products found: ${sorted.length}`;

  return (
    <div className={styles.container}>
      {/* Toolbar */}
      <div className={styles.topBar}>
        <div className={styles.searchBox} role="search">
          <Search size={18} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={ru ? 'Модель или бренд' : 'Model or brand'}
            className={styles.searchInput}
            aria-label={ru ? 'Поиск в каталоге' : 'Search the catalog'}
          />
          {isPending && <span className={styles.searchSpinner} aria-hidden="true" />}
          {searchInput && !isPending && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setParams({ q: '' });
              }}
              className={styles.clearSearchBtn}
              aria-label={ru ? 'Очистить поиск' : 'Clear search'}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          ref={toggleRef}
          type="button"
          className={styles.filterToggle}
          onClick={() => setDrawerOpen(true)}
          aria-expanded={drawerOpen}
          aria-controls="catalog-filters"
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          {ru ? 'Фильтры' : 'Filters'}
          {filterCount > 0 && <span className={styles.filterToggleCount}>{filterCount}</span>}
        </button>

        <label className={styles.sortBox}>
          <span className={styles.sortLabel}>{ru ? 'Сортировка' : 'Sort'}</span>
          <select
            value={sortBy}
            onChange={(e) => setParams({ sort: e.target.value === 'popular' ? '' : e.target.value })}
            className={styles.sortSelect}
            aria-label={ru ? 'Сортировка' : 'Sort by'}
          >
            <option value="popular">{ru ? 'Популярные' : 'Popular'}</option>
            <option value="new">{ru ? 'Новинки' : 'New arrivals'}</option>
            <option value="price_asc">{ru ? 'Сначала дешевле' : 'Price: low to high'}</option>
            <option value="price_desc">{ru ? 'Сначала дороже' : 'Price: high to low'}</option>
            <option value="rating">{ru ? 'По рейтингу' : 'Top rated'}</option>
          </select>
        </label>
      </div>

      <div className={styles.mainLayout}>
        {drawerOpen && <div className={styles.scrim} onClick={() => setDrawerOpen(false)} aria-hidden="true" />}
        <aside
          id="catalog-filters"
          className={`${styles.sidebar} ${drawerOpen ? styles.sidebarOpen : ''}`}
          aria-label={ru ? 'Фильтры' : 'Filters'}
          role={isMobile ? 'dialog' : undefined}
          aria-modal={isMobile && drawerOpen ? true : undefined}
          inert={isMobile && !drawerOpen}
        >
          <div className={styles.drawerHead}>
            <h2>{ru ? 'Фильтры' : 'Filters'}</h2>
            <button
              ref={closeRef}
              type="button"
              className={styles.drawerClose}
              onClick={() => setDrawerOpen(false)}
              aria-label={ru ? 'Закрыть фильтры' : 'Close filters'}
            >
              <X size={20} />
            </button>
          </div>

          <div className={styles.sidebarBody}>{filtersPanel}</div>

          <div className={styles.drawerFoot}>
            {filterCount > 0 && (
              <Button variant="ghost" onClick={clearAll}>
                {ru ? 'Сбросить' : 'Reset'}
              </Button>
            )}
            <Button fullWidth onClick={() => setDrawerOpen(false)}>
              {ru ? `Показать ${sorted.length}` : `Show ${sorted.length}`}
            </Button>
          </div>
        </aside>

        <div className={styles.gridArea}>
          {/* The filter sidebar (with its h2) is hidden on phones; this keeps h1 → h2 → h3 (cards) */}
          <h2 className="sr-only">{ru ? 'Товары' : 'Products'}</h2>
          <div className={styles.resultsBar}>
            <p className={styles.resultsInfo} role="status" aria-live="polite">
              {resultsLabel}
            </p>
            {tags.length > 0 && (
              <ul className={styles.tags} aria-label={ru ? 'Активные фильтры' : 'Active filters'}>
                {tags.map((t) => (
                  <li key={t.key}>
                    <button
                      type="button"
                      className={styles.tag}
                      onClick={t.remove}
                      aria-label={`${ru ? 'Убрать фильтр' : 'Remove filter'}: ${t.label}`}
                    >
                      {t.label}
                      <X size={14} aria-hidden="true" />
                    </button>
                  </li>
                ))}
                {tags.length > 1 && (
                  <li>
                    <button type="button" className={styles.tagReset} onClick={clearAll}>
                      {ru ? 'Сбросить всё' : 'Clear all'}
                    </button>
                  </li>
                )}
              </ul>
            )}
          </div>

          {sorted.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>{ru ? 'Ничего не найдено' : 'No products found'}</h3>
              <p>
                {ru
                  ? 'Попробуйте изменить запрос или убрать часть фильтров.'
                  : 'Try a different search or remove some filters.'}
              </p>
              {tags.length > 0 && (
                <Button variant="secondary" onClick={clearAll}>
                  {ru ? 'Сбросить фильтры' : 'Reset filters'}
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className={`${styles.productsGrid} ${isPending ? styles.gridPending : ''}`}>
                {visible.map((product) => (
                  <ProductCard key={product.id} product={product} locale={locale} />
                ))}
              </div>
              {hasMore && (
                <div className={styles.more}>
                  <p>
                    {ru
                      ? `Показано ${visible.length} из ${sorted.length}`
                      : `Showing ${visible.length} of ${sorted.length}`}
                  </p>
                  <Button variant="outline" onClick={() => setParams({ page: String(page + 1) }, { keepPage: true })}>
                    {ru ? 'Показать ещё' : 'Show more'}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

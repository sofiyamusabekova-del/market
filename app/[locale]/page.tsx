import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ShieldCheck, BadgeCheck, Truck, CreditCard, Headphones } from 'lucide-react';
import { Locale, formatPrice } from '@/lib/i18n';
import { getCategories, getProducts } from '@/lib/server-api';
import { PopularProducts } from '@/components/home/PopularProducts';
import { PromoSlider } from '@/components/home/PromoSlider';
import { buttonClassName } from '@/components/ui/Button';
import { ProductImage } from '@/components/ui/ProductImage';
import { storeInfo } from '@/lib/store-info';
import styles from './page.module.css';
import type { Metadata } from 'next';
import { pageMetadata, jsonLd, SITE_NAME, SITE_URL } from '@/lib/seo';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const locale: Locale = (await params).locale === 'en' ? 'en' : 'ru';
  return {
    ...pageMetadata({
      locale,
      path: '/',
      description:
        locale === 'en'
          ? 'Flagship smartphones, laptops, audio and home tech with a manufacturer warranty. Same-day delivery in Tashkent and shipping across Uzbekistan.'
          : 'Флагманские смартфоны, ноутбуки, аудиотехника и бытовая техника с гарантией производителя. Доставка по Ташкенту день в день и по всему Узбекистану.',
    }),
    title: { absolute: locale === 'en' ? 'VOLT STORE — Premium electronics store' : 'VOLT STORE — Премиальный интернет-магазин электроники' },
  };
}

// The hero features one real catalogue item; falls back to the first bestseller.
const HERO_SLUG = 'sony-wh-1000xm5-wireless-black';

const CATEGORY_COPY: Record<string, { ru: string; en: string }> = {
  smartphones: { ru: 'Флагманы и новинки сезона', en: 'Flagships and new arrivals' },
  laptops: { ru: 'Для работы, учёбы и игр', en: 'For work, study and play' },
  appliances: { ru: 'Умная техника для дома', en: 'Smart devices for home' },
  audio: { ru: 'Звук без компромиссов', en: 'Sound without compromise' },
  gaming: { ru: 'Консоли и аксессуары', en: 'Consoles and gear' },
  wearables: { ru: 'Здоровье и активность', en: 'Health and fitness' },
};

export default async function HomePage({ params }: HomePageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const ru = locale === 'ru';

  const [categories, allProducts] = await Promise.all([getCategories(), getProducts()]);

  // Bestsellers first, then the rest of the catalogue (stable order, no duplicates)
  const ranked = [...allProducts.filter((p) => p.isBestseller), ...allProducts.filter((p) => !p.isBestseller)];
  const offers = allProducts.filter((p) => p.oldPrice && p.oldPrice > p.price).slice(0, 5);
  const hero = allProducts.find((p) => p.slug === HERO_SLUG) ?? ranked[0];
  // Products already shown in the hero or the offers slider are not repeated in "All"
  const shownElsewhere = [hero?.slug, ...offers.map((p) => p.slug)].filter(Boolean) as string[];
  // Large product photo for the About block: it shows a product, not the store, and does not
  // repeat the hero or an offer. TODO(owner): replace with a real showroom photo when available.
  const notShown = allProducts.filter((p) => p.images[0] && !shownElsewhere.includes(p.slug));
  const aboutProduct = notShown.find((p) => p.categorySlug === 'laptops') ?? notShown[0];

  // A real product photo for every category tile
  const categoryTiles = categories.map((c) => ({
    ...c,
    image: allProducts.find((p) => p.categorySlug === c.slug && p.images[0])?.images[0],
  }));
  // Real number of products on sale (category itemCount values are not reliable — see AUDIT.md)
  const totalItems = allProducts.length;

  // Each claim matches the delivery / warranty pages.
  // TODO(owner): warranty term differs across the site ("1 год" vs "12–24 месяца"), so no number is shown here.
  const advantages = [
    { icon: BadgeCheck, title: ru ? 'Оригинальная техника' : 'Genuine devices', text: ru ? 'Официальные поставки и серийные номера.' : 'Official supply with verified serial numbers.' },
    { icon: ShieldCheck, title: ru ? 'Гарантия производителя' : 'Manufacturer warranty', text: ru ? 'Официальная гарантия и возврат в течение 14 дней.' : 'Official warranty and 14-day returns.' },
    { icon: Truck, title: ru ? 'Доставка' : 'Delivery', text: ru ? 'По Ташкенту — день в день при заказе до 16:00, по регионам — 24–48 часов.' : 'Same day in Tashkent for orders before 16:00, 24–48 hours to regions.' },
    { icon: CreditCard, title: ru ? 'Удобная оплата' : 'Easy payment', text: ru ? 'Payme, Click, банковская карта или наличными курьеру.' : 'Payme, Click, bank card or cash on delivery.' },
    { icon: Headphones, title: ru ? 'Поддержка' : 'Support', text: `${storeInfo.hours.supportShort[locale]}, ${storeInfo.phone}` },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_NAME,
          url: `${SITE_URL}/${locale}`,
          inLanguage: locale,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${SITE_URL}/${locale}/catalog?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        })}
      />
      {/* ───────────── Hero ───────────── */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={styles.heroLabel}>
              <span className="eyebrow eyebrow-brand">Premium technology</span>
              <span className={styles.heroLabelSep} aria-hidden="true" />
              <span className="eyebrow">VOLT STORE · {ru ? 'Ташкент' : 'Tashkent'}</span>
            </p>
            {/* The headline is the LCP element: it is never hidden (no opacity/clip at start),
                the lines only drift up a little on first paint. */}
            <h1 className={styles.heroTitle}>
              <span className={styles.line} style={{ ['--i' as string]: 0 }}>
                {ru ? 'Технологии.' : 'Technology.'}
              </span>{' '}
              <span className={`${styles.line} ${styles.lineMuted}`} style={{ ['--i' as string]: 1 }}>
                {ru ? 'Ничего лишнего.' : 'Nothing extra.'}
              </span>
            </h1>
            <p className={`${styles.heroLead} ${styles.in}`} style={{ ['--d' as string]: '220ms' }}>
              {ru
                ? 'Смартфоны, ноутбуки, звук и умный дом от ведущих брендов. Официальная гарантия и доставка по всему Узбекистану.'
                : 'Phones, laptops, audio and smart home from leading brands. Official warranty and delivery across Uzbekistan.'}
            </p>
            <div className={`${styles.heroActions} ${styles.in}`} style={{ ['--d' as string]: '300ms' }}>
              <Link
                href={`/${locale}/catalog`}
                className={buttonClassName({ size: 'lg', className: styles.ctaPrimary })}
              >
                {ru ? 'Перейти в каталог' : 'Shop the catalog'}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              {offers.length > 0 && (
                <a href="#offers" className={buttonClassName({ variant: 'outline', size: 'lg' })}>
                  {ru ? 'Смотреть акции' : 'See offers'}
                </a>
              )}
            </div>
          </div>

          {hero && (
            <Link
              href={`/${locale}/product/${hero.slug}`}
              className={`${styles.heroVisual} ${styles.inVisual}`}
              aria-label={hero.title[locale]}
            >
              {/* TODO(owner): replace with an official product render once image rights are confirmed */}
              <ProductImage
                images={hero.images}
                alt={hero.title[locale]}
                priority
                sizes="(max-width: 900px) 100vw, 52vw"
              />
              <span className={styles.heroChip}>
                <span className={styles.heroChipLabel}>{ru ? 'Выбор недели' : 'Pick of the week'}</span>
                <strong>{hero.title[locale]}</strong>
                <span className={styles.heroChipPrice}>
                  {formatPrice(hero.price, locale)}
                  <ArrowUpRight size={16} />
                </span>
              </span>
            </Link>
          )}
        </div>
      </section>

      {/* ───────────── Categories ───────────── */}
      <section className={styles.section}>
        <div className="container">
          <header className={styles.sectionHead}>
            <div>
              <span className="eyebrow">{ru ? 'Категории' : 'Categories'}</span>
              <h2>{ru ? 'Всё, что на связи с вами' : 'Everything that keeps you connected'}</h2>
            </div>
            <Link href={`/${locale}/catalog`} className={styles.headLink}>
              {ru ? 'Весь каталог' : 'All products'} <ArrowRight size={16} />
            </Link>
          </header>

          <div className={styles.catGrid}>
            {categoryTiles.map((c, i) => (
              <Link
                key={c.id}
                href={`/${locale}/catalog/${c.slug}`}
                className={styles.catTile}
                data-reveal
                style={{ ['--i' as string]: i % 3 }}
              >
                <div className={styles.catText}>
                  <h3>{c.name[locale]}</h3>
                  {CATEGORY_COPY[c.slug] && <p>{CATEGORY_COPY[c.slug][locale]}</p>}
                </div>
                {c.image && (
                  <ProductImage
                    images={[c.image]}
                    alt=""
                    sizes={i === 0 ? '(max-width: 600px) 100vw, 66vw' : '(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw'}
                    className={styles.catImg}
                  />
                )}
                <span className={styles.catArrow} aria-hidden="true">
                  <ArrowUpRight size={18} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Popular ───────────── */}
      <section className={`${styles.section} ${styles.sectionTight}`}>
        <div className="container">
          <header className={styles.sectionHead}>
            <div>
              <span className="eyebrow">{ru ? 'Популярное' : 'Popular'}</span>
              <h2>{ru ? 'Выбор покупателей' : 'Customer favourites'}</h2>
            </div>
            <Link href={`/${locale}/catalog?sort=rating`} className={styles.headLink}>
              {ru ? 'Смотреть все' : 'View all'} <ArrowRight size={16} />
            </Link>
          </header>

          <PopularProducts
            products={ranked}
            categories={categories}
            shownElsewhere={shownElsewhere}
            locale={locale}
          />
        </div>
      </section>

      {/* ───────────── Offers ───────────── */}
      {offers.length > 0 && (
        <section id="offers" className={styles.offers}>
          <div className="container">
            <header className={`${styles.sectionHead} ${styles.onDark}`}>
              <div>
                <span className={`eyebrow ${styles.offersEyebrow}`}>
                  {ru ? 'Специальные предложения' : 'Special offers'}
                </span>
                <h2 className={styles.offersTitle}>{ru ? 'Акции недели' : 'This week’s deals'}</h2>
              </div>
            </header>
            <div data-reveal>
              <PromoSlider products={offers} locale={locale} />
            </div>
          </div>
        </section>
      )}

      {/* ───────────── About ───────────── */}
      <section className={styles.section}>
        <div className={`container ${styles.about}`}>
          {aboutProduct && (
            <Link
              href={`/${locale}/product/${aboutProduct.slug}`}
              className={styles.aboutMedia}
              data-reveal
              aria-label={aboutProduct.title[locale]}
            >
              <ProductImage
                images={aboutProduct.images}
                alt={aboutProduct.title[locale]}
                sizes="(max-width: 900px) 100vw, 50vw"
              />
            </Link>
          )}
          <div className={styles.aboutBody} data-reveal style={{ ['--i' as string]: 1 }}>
            <span className="eyebrow">{ru ? 'О магазине' : 'About us'}</span>
            <h2 className={styles.aboutTitle}>
              {ru ? 'Технологии для вашего комфорта.' : 'Technology for your comfort.'}
            </h2>
            <p>
              {ru
                ? 'Проверяем каждую поставку, даём официальную гарантию и помогаем с выбором — до и после покупки.'
                : 'Every shipment is checked, every device carries an official warranty, and we help you choose — before and after you buy.'}
            </p>
            <dl className={styles.stats}>
              <div>
                <dt>{ru ? 'товаров в каталоге' : 'products in the catalogue'}</dt>
                <dd>{totalItems.toLocaleString('ru-RU')}</dd>
              </div>
              <div>
                <dt>{ru ? 'категорий техники' : 'categories'}</dt>
                <dd>{categories.length}</dd>
              </div>
              <div>
                <dt>{ru ? 'дней на возврат' : 'days to return'}</dt>
                <dd>14</dd>
              </div>
            </dl>
            <Link href={`/${locale}/about`} className={buttonClassName({ variant: 'outline' })}>
              {ru ? 'Подробнее о нас' : 'More about us'} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ───────────── Advantages ───────────── */}
      <section className={styles.perks} aria-label={ru ? 'Преимущества' : 'Why VOLT STORE'}>
        <div className={`container ${styles.perksGrid}`}>
          {advantages.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className={styles.perk} data-reveal style={{ ['--i' as string]: i }}>
              <Icon size={24} strokeWidth={1.5} className={styles.perkIcon} />
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ShieldCheck, BadgeCheck, Truck, CreditCard, Headphones } from 'lucide-react';
import { Locale, formatPrice } from '@/lib/i18n';
import { getCategories, getProducts } from '@/lib/server-api';
import { ProductCard } from '@/components/ui/ProductCard';
import { PromoSlider } from '@/components/home/PromoSlider';
import { HeroMorph } from '@/components/home/HeroMorph';
import styles from './page.module.css';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

// The hero features one real catalogue item; falls back to the first bestseller.
const HERO_SLUG = 'sony-wh-1000xm5-wireless-black';

// The first hero line melts through the store's main categories, then returns to the start.
const HERO_WORDS: Record<Locale, string[]> = {
  ru: ['Технологии.', 'Смартфоны.', 'Ноутбуки.', 'Звук.', 'Умный дом.'],
  en: ['Technology,', 'Phones,', 'Laptops,', 'Audio,', 'Smart home,'],
};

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

  const bestsellers = allProducts.filter((p) => p.isBestseller).slice(0, 8);
  const popular = bestsellers.length >= 4 ? bestsellers : allProducts.slice(0, 8);
  const offers = allProducts.filter((p) => p.oldPrice && p.oldPrice > p.price).slice(0, 5);
  const hero = allProducts.find((p) => p.slug === HERO_SLUG) ?? popular[0] ?? allProducts[0];

  // A real product photo for every category tile
  const categoryTiles = categories.map((c) => ({
    ...c,
    image: allProducts.find((p) => p.categorySlug === c.slug && p.images[0])?.images[0],
  }));
  const totalItems = categories.reduce((sum, c) => sum + c.itemCount, 0);

  const advantages = [
    { icon: BadgeCheck, title: ru ? 'Оригинальная продукция' : 'Genuine products', text: ru ? 'Только официальные поставки от производителей.' : 'Official supply straight from brands.' },
    { icon: ShieldCheck, title: ru ? 'Гарантия 1 год' : '1-year warranty', text: ru ? 'Обслуживание в авторизованных центрах.' : 'Serviced at authorised centres.' },
    { icon: Truck, title: ru ? 'Быстрая доставка' : 'Fast delivery', text: ru ? 'По Ташкенту — день в день, по регионам — 24–48 часов.' : 'Same day in Tashkent, 24–48 hours to regions.' },
    { icon: CreditCard, title: ru ? 'Безопасная оплата' : 'Secure payment', text: ru ? 'Payme, Click, карта или наличными.' : 'Payme, Click, card or cash.' },
    { icon: Headphones, title: ru ? 'Поддержка' : 'Support', text: ru ? 'Консультации ежедневно с 9:00 до 21:00.' : 'Advice daily from 9:00 to 21:00.' },
  ];

  return (
    <>
      {/* ───────────── Hero ───────────── */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <span className={`eyebrow ${styles.in}`} style={{ ['--d' as string]: '0ms' }}>
              {ru ? 'VOLTSTORE · Ташкент' : 'VOLTSTORE · Tashkent'}
            </span>
            {/* Signature moment: lines rise out of their masks, then the first line goo-morphs
                through what the store sells. Screen readers get the static sentence from
                aria-label; the animated pieces are aria-hidden. */}
            <h1
              className={styles.heroTitle}
              aria-label={ru ? 'Технологии. Без лишнего.' : 'Technology, beautifully simple.'}
            >
              <span className={styles.line} aria-hidden="true">
                <span style={{ ['--i' as string]: 0 }}>
                  <HeroMorph words={HERO_WORDS[locale]} />
                </span>
              </span>
              <span className={styles.line} aria-hidden="true">
                <span className={styles.lineMuted} style={{ ['--i' as string]: 1 }}>
                  {ru ? 'Без лишнего.' : 'beautifully simple.'}
                </span>
              </span>
            </h1>
            <p className={`${styles.heroLead} ${styles.in}`} style={{ ['--d' as string]: '380ms' }}>
              {ru
                ? 'Смартфоны, ноутбуки, звук и умный дом от ведущих брендов. Официальная гарантия и доставка по всему Узбекистану.'
                : 'Phones, laptops, audio and smart home from leading brands. Official warranty and delivery across Uzbekistan.'}
            </p>
            <div className={`${styles.heroActions} ${styles.in}`} style={{ ['--d' as string]: '460ms' }}>
              <Link href={`/${locale}/catalog`} className={styles.ctaPrimary}>
                {ru ? 'Перейти в каталог' : 'Shop the catalog'}
                <ArrowRight size={18} />
              </Link>
              <a href="#offers" className={styles.ctaGhost}>
                {ru ? 'Смотреть акции' : 'See offers'}
              </a>
            </div>
          </div>

          {hero && (
            <Link
              href={`/${locale}/product/${hero.slug}`}
              className={`${styles.heroVisual} ${styles.inVisual}`}
              aria-label={hero.title[locale]}
            >
              <img src={hero.images[0]} alt={hero.title[locale]} fetchPriority="high" />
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
                  <p>{CATEGORY_COPY[c.slug]?.[locale] ?? `${c.itemCount} ${ru ? 'товаров' : 'items'}`}</p>
                </div>
                {c.image && <img src={c.image} alt="" loading="lazy" decoding="async" className={styles.catImg} />}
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

          <div className={styles.productGrid}>
            {popular.map((product, i) => (
              <div key={product.id} data-reveal style={{ ['--i' as string]: i % 4 }}>
                <ProductCard product={product} locale={locale} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Offers ───────────── */}
      {offers.length > 0 && (
        <section id="offers" className={styles.offers}>
          <div className="container">
            <header className={`${styles.sectionHead} ${styles.onDark}`}>
              <div>
                <span className="eyebrow">{ru ? 'Специальные предложения' : 'Special offers'}</span>
                <h2>{ru ? 'Акции недели' : 'This week’s deals'}</h2>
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
          <div data-reveal>
            <span className="eyebrow">{ru ? 'О магазине' : 'About us'}</span>
            <h2 className={styles.aboutTitle}>
              {ru ? 'Технологии для вашего комфорта.' : 'Technology for your comfort.'}
            </h2>
          </div>
          <div className={styles.aboutBody} data-reveal style={{ ['--i' as string]: 1 }}>
            <p>
              {ru
                ? 'Мы отбираем технику, которой пользуемся сами: проверяем каждую поставку, даём официальную гарантию и помогаем с выбором — до и после покупки.'
                : 'We stock the devices we use ourselves: every shipment is checked, every product carries an official warranty, and we help you choose — before and after you buy.'}
            </p>
            <dl className={styles.stats}>
              <div>
                <dt>{ru ? 'товаров в каталоге' : 'products in stock'}</dt>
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
            <Link href={`/${locale}/about`} className={styles.headLink}>
              {ru ? 'Подробнее о нас' : 'More about us'} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ───────────── Advantages ───────────── */}
      <section className={styles.perks} aria-label={ru ? 'Преимущества' : 'Why VOLTSTORE'}>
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

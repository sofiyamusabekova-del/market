import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductImage } from '@/components/ui/ProductImage';
import {
  BadgeCheck,
  PackageCheck,
  ScanSearch,
  Receipt,
  Truck,
  CreditCard,
  RotateCcw,
  Headphones,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import { Locale } from '@/lib/i18n';
import { getCategories, getProducts } from '@/lib/server-api';
import { storeInfo } from '@/lib/store-info';
import { pluralRu } from '@/lib/plural';
import { buttonClassName } from '@/components/ui/Button';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { Product } from '@/types';
import styles from './about.module.css';
import { pageMetadata } from '@/lib/seo';

interface AboutPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const locale: Locale = (await params).locale === 'en' ? 'en' : 'ru';
  return pageMetadata({
    locale,
    path: '/about',
    title: locale === 'en' ? 'About' : 'О магазине',
    description:
      locale === 'en'
        ? 'VOLT STORE: premium electronics in Tashkent. How we work, brands in the catalog, delivery and returns.'
        : 'VOLT STORE — премиальная электроника в Ташкенте. Как мы работаем, бренды в каталоге, доставка и возврат.',
  });
}

const brandOf = (p: Product) =>
  p.attributes.find((a) => a.name.ru === 'Бренд' || a.name.en === 'Brand')?.value.ru ?? '';

export default async function AboutPage({ params }: AboutPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const ru = locale === 'ru';

  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  // Real numbers from the catalog, nothing invented
  const brandCounts = new Map<string, number>();
  products.forEach((p) => {
    const b = brandOf(p);
    if (b) brandCounts.set(b, (brandCounts.get(b) ?? 0) + 1);
  });
  const brands = Array.from(brandCounts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const activeCategories = categories.filter((c) => products.some((p) => p.categorySlug === c.slug)).length;

  // TODO(owner): replace with a real photo of the showroom or team when available
  const heroProduct = products.find((p) => p.categorySlug === 'audio' && p.images[0]) ?? products.find((p) => p.images[0]);

  const principles = [
    {
      icon: BadgeCheck,
      title: ru ? 'Только оригинальная техника' : 'Genuine devices only',
      // TODO(owner): confirm supply channels before naming distributors or official partnerships
      text: ru
        ? 'Продаём оригинальные устройства с заводской упаковкой и серийным номером.'
        : 'We sell genuine devices in factory packaging with a serial number.',
    },
    {
      icon: PackageCheck,
      title: ru ? 'Честное наличие' : 'Honest stock',
      text: ru
        ? 'На сайте виден реальный остаток. Если товара нет, мы так и пишем — без «уточняйте у менеджера».'
        : 'The site shows real stock. If something is out, we say so plainly.',
    },
    {
      icon: ScanSearch,
      title: ru ? 'Проверка перед оплатой' : 'Inspect before you pay',
      text: ru
        ? 'В шоуруме и при оплате курьеру можно осмотреть технику до оплаты.'
        : 'In the showroom or when paying the courier, you can inspect the device first.',
    },
    {
      icon: Receipt,
      title: ru ? 'Без скрытых доплат' : 'No hidden fees',
      text: ru
        ? 'Итог заказа считается по актуальной цене каталога, стоимость доставки видна до подтверждения.'
        : 'Your total uses the current catalog price, and delivery cost is shown before you confirm.',
    },
  ];

  // Same wording as the delivery, warranty and checkout pages
  const services = [
    {
      icon: Truck,
      title: ru ? 'Доставка' : 'Delivery',
      text: ru
        ? 'По Ташкенту — день в день при заказе до 16:00, по регионам — 24–48 часов.'
        : 'Same day in Tashkent for orders before 16:00, 24–48 hours to regions.',
      href: `/${locale}/delivery`,
    },
    {
      icon: CreditCard,
      title: ru ? 'Оплата' : 'Payment',
      text: ru
        ? 'Онлайн через Payme, Click или картой, либо наличными и картой курьеру.'
        : 'Online via Payme, Click or card, or cash and card to the courier.',
      href: `/${locale}/delivery`,
    },
    {
      icon: RotateCcw,
      title: ru ? 'Гарантия и возврат' : 'Warranty and returns',
      // TODO(owner): the warranty term differs across the site, so no number is shown
      text: ru
        ? 'Гарантия производителя. Возврат в течение 14 дней при сохранности упаковки.'
        : 'Manufacturer warranty. Returns within 14 days with intact packaging.',
      href: `/${locale}/warranty`,
    },
    {
      icon: Headphones,
      title: ru ? 'Поддержка' : 'Support',
      text: `${storeInfo.hours.supportShort[locale]}, ${storeInfo.phone}`,
      href: `/${locale}/contacts`,
    },
  ];

  const faq = [
    {
      q: ru ? 'Как быстро вы доставляете?' : 'How fast is delivery?',
      a: ru
        ? 'По Ташкенту — в день заказа, если оформить его до 16:00. В регионы — за 24–48 часов. Стоимость доставки видна при оформлении.'
        : 'In Tashkent, the same day for orders placed before 16:00. To regions, 24–48 hours. Delivery cost is shown at checkout.',
    },
    {
      q: ru ? 'Можно ли забрать заказ самому?' : 'Can I pick up the order myself?',
      a: ru
        ? `Да, в шоуруме: ${storeInfo.address.ru}. ${storeInfo.hours.showroom.ru}. Технику можно проверить перед оплатой.`
        : `Yes, at the showroom: ${storeInfo.address.en}. ${storeInfo.hours.showroom.en}. You can check the device before paying.`,
    },
    {
      q: ru ? 'Нужно ли регистрироваться?' : 'Do I need an account?',
      a: ru
        ? 'Нет. Корзина и избранное сохраняются в браузере, а заказ можно оформить по имени и телефону.'
        : 'No. Your bag and favorites are saved in the browser, and you can order with just your name and phone.',
    },
    {
      q: ru ? 'Как вернуть товар?' : 'How do I return an item?',
      a: ru
        ? 'В течение 14 дней с момента получения, если сохранены упаковка и товарный вид. Напишите или позвоните в поддержку.'
        : 'Within 14 days of delivery if the packaging and condition are intact. Contact support by phone or email.',
    },
  ];

  const stats = [
    { value: products.length, label: ru ? pluralRu(products.length, ['товар', 'товара', 'товаров']) + ' в каталоге' : 'products in the catalog' },
    { value: brands.length, label: ru ? pluralRu(brands.length, ['бренд', 'бренда', 'брендов']) : 'brands' },
    { value: activeCategories, label: ru ? pluralRu(activeCategories, ['категория', 'категории', 'категорий']) : 'categories' },
  ];

  return (
    <div className="container" style={{ paddingTop: '1.5rem', paddingBottom: 'var(--section-y)' }}>
      <Breadcrumbs
        label={ru ? 'Навигация' : 'Breadcrumb'}
        items={[{ label: ru ? 'Главная' : 'Home', href: `/${locale}` }, { label: ru ? 'О магазине' : 'About' }]}
      />

      {/* Hero */}
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.heroText}>
          <span className="eyebrow">{ru ? 'О магазине' : 'About us'}</span>
          <h1 id="about-title" className={styles.title}>
            {ru ? 'Технологии без лишнего шума.' : 'Technology without the noise.'}
          </h1>
          <p className={styles.lead}>
            {ru
              ? 'VOLT STORE — магазин электроники в Ташкенте. Смартфоны, ноутбуки, звук, умная техника для дома: только то, за что мы готовы ручаться.'
              : 'VOLT STORE is an electronics store in Tashkent. Phones, laptops, audio and smart home tech: only what we are ready to stand behind.'}
          </p>
          <dl className={styles.stats}>
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {heroProduct && (
          <div className={styles.heroMedia}>
            <ProductImage
              images={heroProduct.images}
              alt={heroProduct.title[locale]}
              priority
              sizes="(max-width: 900px) 100vw, 45vw"
            />
          </div>
        )}
      </section>

      {/* Concept */}
      <section className={styles.concept} aria-labelledby="about-concept" data-reveal>
        <h2 id="about-concept" className={styles.conceptTitle}>
          {ru ? 'Меньше выбора ради выбора. Больше уверенности в покупке.' : 'Less choice for its own sake. More confidence in what you buy.'}
        </h2>
        <div className={styles.conceptBody}>
          <p>
            {ru
              ? 'Мы не пытаемся продать всё подряд. В каталоге — устройства, которые мы понимаем и можем объяснить: что выбрать, чем модели отличаются и что придёт в коробке.'
              : 'We don’t try to sell everything. The catalog holds devices we understand and can explain: what to pick, how models differ and what comes in the box.'}
          </p>
          <p>
            {ru
              ? 'Сайт устроен так же: реальные цены и остатки, честные характеристики, сравнение моделей одной категории и понятное оформление заказа.'
              : 'The site works the same way: real prices and stock, honest specs, side-by-side comparison within a category and a clear checkout.'}
          </p>
          {/* TODO(owner): add the real story of the store (year, founders, milestones) when provided */}
        </div>
      </section>

      {/* Principles */}
      <section className={styles.section} aria-labelledby="about-principles">
        <h2 id="about-principles" className={styles.sectionTitle}>
          {ru ? 'Как мы работаем' : 'How we work'}
        </h2>
        <ul className={styles.principles}>
          {principles.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className={styles.principle} data-reveal style={{ ["--i" as string]: i }}>
              <Icon size={24} strokeWidth={1.5} className={styles.icon} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Brands: taken from the catalog, linked to the brand filter. Not a list of official partners. */}
      {brands.length > 0 && (
        <section className={styles.section} aria-labelledby="about-brands">
          <div className={styles.sectionHead}>
            <h2 id="about-brands" className={styles.sectionTitle}>
              {ru ? 'Бренды в каталоге' : 'Brands in the catalog'}
            </h2>
            <p className={styles.sectionNote}>
              {ru ? 'Нажмите на бренд, чтобы посмотреть его товары.' : 'Tap a brand to see its products.'}
            </p>
          </div>
          <ul className={styles.brands} data-reveal>
            {brands.map(([name, count]) => (
              <li key={name}>
                <Link href={`/${locale}/catalog?brand=${encodeURIComponent(name)}`} className={styles.brand}>
                  <span className={styles.brandName}>{name}</span>
                  <span className={styles.brandCount}>
                    {count} {ru ? pluralRu(count, ['товар', 'товара', 'товаров']) : count === 1 ? 'item' : 'items'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Services */}
      <section className={styles.section} aria-labelledby="about-services">
        <h2 id="about-services" className={styles.sectionTitle}>
          {ru ? 'Сервис' : 'Service'}
        </h2>
        <ul className={styles.services} data-reveal>
          {services.map(({ icon: Icon, title, text, href }) => (
            <li key={title}>
              <Link href={href} className={styles.service}>
                <Icon size={22} strokeWidth={1.5} className={styles.icon} aria-hidden="true" />
                <span className={styles.serviceText}>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
                <ArrowRight size={18} className={styles.serviceArrow} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQ: answers repeat what the delivery, warranty and checkout pages already say */}
      <section className={styles.section} aria-labelledby="about-faq">
        <h2 id="about-faq" className={styles.sectionTitle}>
          {ru ? 'Частые вопросы' : 'FAQ'}
        </h2>
        <div className={styles.faq} data-reveal>
          {faq.map(({ q, a }) => (
            <details key={q} className={styles.faqItem}>
              <summary>
                <span>{q}</span>
                <ChevronDown size={20} className={styles.faqChevron} aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className={styles.cta} aria-labelledby="about-cta" data-reveal>
        <h2 id="about-cta">{ru ? 'Подберём технику под ваши задачи.' : 'Let’s find the right device for you.'}</h2>
        <p>
          {ru
            ? `Загляните в каталог или позвоните: ${storeInfo.phone}.`
            : `Browse the catalog or call us: ${storeInfo.phone}.`}
        </p>
        <div className={styles.ctaActions}>
          <Link href={`/${locale}/catalog`} className={buttonClassName({ variant: 'inverse', size: 'lg' })}>
            {ru ? 'Перейти в каталог' : 'Shop the catalog'}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href={`/${locale}/contacts`} className={styles.ctaSecondary}>
            {ru ? 'Контакты' : 'Contacts'}
          </Link>
        </div>
      </section>
    </div>
  );
}

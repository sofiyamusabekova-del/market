import type { Metadata } from 'next';
import type { Locale } from '@/lib/i18n';

/** Canonical origin; set NEXT_PUBLIC_SITE_URL in production. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://voltstore.uz').replace(/\/$/, '');
export const SITE_NAME = 'VOLT STORE';

export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/** hreflang map for a path that exists in both languages (path without the locale, e.g. "/catalog"). */
export function languageAlternates(path: string) {
  const p = path === '/' ? '' : path;
  return { ru: `/ru${p}`, en: `/en${p}`, 'x-default': `/ru${p}` };
}

interface PageMetaInput {
  locale: Locale;
  /** Path without the locale prefix: "/" for home, "/catalog", "/product/slug" */
  path: string;
  title?: string;
  description: string;
  images?: string[];
  type?: 'website' | 'article';
  /** Private or per-visitor pages (cart, checkout, order, favorites) */
  noindex?: boolean;
}

/**
 * Per-page metadata: unique title and description, canonical URL, hreflang ru/en,
 * Open Graph and Twitter card in the page's language.
 */
export function pageMetadata({ locale, path, title, description, images, type = 'website', noindex }: PageMetaInput): Metadata {
  const url = `/${locale}${path === '/' ? '' : path}`;
  const own = images?.filter(Boolean).slice(0, 1);
  // A page's openGraph replaces the parent's, so the default card (app/opengraph-image.tsx) is set here
  const ogImages = own?.length ? own : [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'VOLT STORE' }];
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      title: title ? `${title} | ${SITE_NAME}` : undefined,
      description,
      url,
      siteName: SITE_NAME,
      locale: locale === 'en' ? 'en_US' : 'ru_RU',
      alternateLocale: locale === 'en' ? 'ru_RU' : 'en_US',
      type,
      images: ogImages,
    },
    twitter: { card: 'summary_large_image' },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** schema.org BreadcrumbList; paths include the locale ("/ru/catalog"). */
export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Serialises JSON-LD safely for a <script> tag (no "</script>" breakouts). */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}

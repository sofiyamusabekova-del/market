import { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from './seo';

/** Site-wide defaults. Every public page overrides title, description, canonical and OG via lib/seo.ts. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'VOLT STORE — Премиальный интернет-магазин электроники',
    template: `%s | ${SITE_NAME}`,
  },
  description:
    // TODO(owner): warranty term is not confirmed, so it is not named here
    'Флагманские смартфоны, ноутбуки, аудиотехника и бытовая техника с гарантией производителя. Доставка по Ташкенту день в день и по всему Узбекистану.',
  applicationName: SITE_NAME,
  openGraph: {
    siteName: SITE_NAME,
    locale: 'ru_RU',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
  formatDetection: { telephone: false },
};

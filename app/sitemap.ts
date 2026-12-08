import { MetadataRoute } from 'next';
import { getCategories, getProducts } from '@/lib/server-api';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 3600;

type Entry = { path: string; changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly'; priority: number };

/** Every public page in both languages, each with its ru/en alternate (hreflang). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const now = new Date();

  const pages: Entry[] = [
    { path: '', changeFrequency: 'daily', priority: 1.0 },
    { path: '/catalog', changeFrequency: 'daily', priority: 0.9 },
    ...categories.map((c): Entry => ({ path: `/catalog/${c.slug}`, changeFrequency: 'daily', priority: 0.8 })),
    ...products.map((p): Entry => ({ path: `/product/${p.slug}`, changeFrequency: 'weekly', priority: 0.8 })),
    { path: '/about', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/delivery', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/warranty', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/contacts', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
    { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
  ];

  return (['ru', 'en'] as const).flatMap((locale) =>
    pages.map(({ path, changeFrequency, priority }) => ({
      url: `${SITE_URL}/${locale}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
      alternates: {
        languages: { ru: `${SITE_URL}/ru${path}`, en: `${SITE_URL}/en${path}` },
      },
    }))
  );
}

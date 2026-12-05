import { MetadataRoute } from 'next';
import { getCategories, getProducts } from '@/lib/server-api';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://voltstore.uz').replace(/\/$/, '');
  const locales = ['ru', 'en'];
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const now = new Date();

  const routes: MetadataRoute.Sitemap = [];

  locales.forEach((locale) => {
    routes.push(
      { url: `${baseUrl}/${locale}`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
      { url: `${baseUrl}/${locale}/catalog`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
      { url: `${baseUrl}/${locale}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
      { url: `${baseUrl}/${locale}/delivery`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
      { url: `${baseUrl}/${locale}/warranty`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
      { url: `${baseUrl}/${locale}/contacts`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
      { url: `${baseUrl}/${locale}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
      { url: `${baseUrl}/${locale}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 }
    );

    categories.forEach((category) => {
      routes.push({
        url: `${baseUrl}/${locale}/catalog/${category.slug}`,
        lastModified: now,
        changeFrequency: 'daily',
        priority: 0.8,
      });
    });

    products.forEach((product) => {
      routes.push({
        url: `${baseUrl}/${locale}/product/${product.slug}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    });
  });

  return routes;
}

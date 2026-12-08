import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

/** Public catalogue is open; per-visitor and private pages are kept out of the index. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/*/cart',
        '/*/checkout',
        '/*/order/',
        '/*/admin',
        '/*/favorites',
        '/*/compare',
        '/*/ui',
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

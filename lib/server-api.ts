import { prisma } from './prisma';
import { mockCategories, mockProducts } from '@/mocks/products';
import { Product, Category } from '@/types';

/**
 * Каталог берётся целиком из одного источника: либо из базы, либо из демо-набора
 * (mocks/products.ts). Демо-набор используется, только когда базы нет, она недоступна
 * или в ней ещё нет ни одного товара. Смешивать источники нельзя: витрина и оформление
 * заказа (lib/order-api.ts) должны видеть одни и те же товары и ID.
 */
const SOURCE_TTL_MS = 60_000;
let sourceCache: { demo: boolean; checkedAt: number } | null = null;

export async function isDemoCatalog(): Promise<boolean> {
  if (!prisma) return true;
  if (sourceCache && Date.now() - sourceCache.checkedAt < SOURCE_TTL_MS) {
    return sourceCache.demo;
  }
  let demo: boolean;
  try {
    demo = (await prisma.product.count()) === 0;
  } catch (error) {
    console.warn('Database unavailable, using the demo catalog:', error);
    demo = true;
  }
  sourceCache = { demo, checkedAt: Date.now() };
  return demo;
}

type SortBy = 'popular' | 'price_asc' | 'price_desc' | 'rating' | 'new';

function getDemoProducts(options?: {
  categorySlug?: string;
  search?: string;
  sortBy?: SortBy;
  limit?: number;
}): Product[] {
  let result = [...mockProducts];

  if (options?.categorySlug) {
    result = result.filter((p) => p.categorySlug === options.categorySlug);
  }
  if (options?.search) {
    const q = options.search.toLowerCase();
    result = result.filter(
      (p) =>
        p.title.ru.toLowerCase().includes(q) ||
        p.title.en.toLowerCase().includes(q) ||
        p.categorySlug.toLowerCase().includes(q)
    );
  }
  if (options?.sortBy) {
    if (options.sortBy === 'price_asc') result.sort((a, b) => a.price - b.price);
    else if (options.sortBy === 'price_desc') result.sort((a, b) => b.price - a.price);
    else if (options.sortBy === 'rating') result.sort((a, b) => b.rating - a.rating);
    else if (options.sortBy === 'popular') result.sort((a, b) => b.reviewCount - a.reviewCount);
    else if (options.sortBy === 'new') result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  }
  if (options?.limit) {
    result = result.slice(0, options.limit);
  }
  return result;
}

export async function getCategories(): Promise<Category[]> {
  if (!prisma || (await isDemoCatalog())) {
    return mockCategories;
  }

  try {
    const categories = await prisma.category.findMany({
      orderBy: { nameRu: 'asc' },
    });

    return categories.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: { ru: c.nameRu, en: c.nameEn },
      iconName: c.iconName,
      itemCount: c.itemCount,
    }));
  } catch (error) {
    console.error('Failed to load categories:', error);
    return [];
  }
}

const productInclude = {
  category: true,
  images: { orderBy: { order: 'asc' as const } },
  attributes: true,
};

function mapDbProduct(p: any): Product {
  return {
    id: p.id,
    slug: p.slug,
    title: { ru: p.titleRu, en: p.titleEn },
    subtitle: p.subtitleRu ? { ru: p.subtitleRu, en: p.subtitleEn || '' } : undefined,
    price: p.price,
    oldPrice: p.oldPrice ?? undefined,
    discountPercent: p.discountPercent ?? undefined,
    rating: p.rating,
    reviewCount: p.reviewCount,
    categorySlug: p.category.slug,
    images: p.images.map((img: { url: string }) => img.url),
    inStock: p.inStock,
    stockCount: p.stockCount,
    isBestseller: p.isBestseller,
    isNew: p.isNew,
    attributes: p.attributes.map((a: { nameRu: string; nameEn: string; valueRu: string; valueEn: string }) => ({
      name: { ru: a.nameRu, en: a.nameEn },
      value: { ru: a.valueRu, en: a.valueEn },
    })),
    description: { ru: p.descriptionRu, en: p.descriptionEn },
  };
}

export async function getProducts(options?: {
  categorySlug?: string;
  search?: string;
  sortBy?: SortBy;
  limit?: number;
}): Promise<Product[]> {
  if (!prisma || (await isDemoCatalog())) {
    return getDemoProducts(options);
  }

  try {
    const where: any = {};
    if (options?.categorySlug) {
      where.category = { slug: options.categorySlug };
    }
    if (options?.search) {
      where.OR = [
        { titleRu: { contains: options.search, mode: 'insensitive' } },
        { titleEn: { contains: options.search, mode: 'insensitive' } },
        { descriptionRu: { contains: options.search, mode: 'insensitive' } },
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (options?.sortBy === 'price_asc') orderBy = { price: 'asc' };
    else if (options?.sortBy === 'price_desc') orderBy = { price: 'desc' };
    else if (options?.sortBy === 'rating') orderBy = { rating: 'desc' };
    else if (options?.sortBy === 'popular') orderBy = { reviewCount: 'desc' };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      take: options?.limit,
      include: productInclude,
    });

    // Пустой результат — это честный ответ («ничего не найдено»), а не повод показать демо-товары.
    return products.map(mapDbProduct);
  } catch (error) {
    console.error('Failed to load products:', error);
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!prisma || (await isDemoCatalog())) {
    return mockProducts.find((p) => p.slug === slug) || null;
  }

  try {
    const p = await prisma.product.findUnique({
      where: { slug },
      include: productInclude,
    });
    return p ? mapDbProduct(p) : null;
  } catch (error) {
    console.error('Failed to load product:', slug, error);
    return null;
  }
}

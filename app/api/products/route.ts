import { NextRequest, NextResponse } from 'next/server';
import { getProducts, getCategories } from '@/lib/server-api';

const SORTS = ['price_asc', 'price_desc', 'rating', 'popular', 'new'] as const;
type Sort = (typeof SORTS)[number];
const MAX_LIMIT = 100;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get('category')?.slice(0, 64) || undefined;
    const search = searchParams.get('search')?.slice(0, 100) || undefined;
    const sortParam = searchParams.get('sortBy');
    const sortBy = SORTS.includes(sortParam as Sort) ? (sortParam as Sort) : undefined;
    // NaN or a huge number would reach the database query as-is
    const rawLimit = Number(searchParams.get('limit'));
    const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, MAX_LIMIT) : undefined;

    const [products, categories] = await Promise.all([
      getProducts({ categorySlug, search, sortBy, limit }),
      getCategories(),
    ]);

    return NextResponse.json({
      success: true,
      products,
      categories,
      count: products.length,
    });
  } catch (error) {
    // Details stay in the server log; the client never sees database errors
    console.error('Catalog API error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch catalog' }, { status: 500 });
  }
}

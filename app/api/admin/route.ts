import { NextRequest, NextResponse } from 'next/server';
import { getAdminData, updateOrderStatus, saveProduct, deleteProduct } from '@/lib/admin-api';
import { requireAdmin } from '@/lib/admin-auth';

const ORDER_STATUSES = ['PENDING', 'PROCESSING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;
type OrderStatus = (typeof ORDER_STATUSES)[number];

function unauthorized() {
  return NextResponse.json({ success: false, error: 'Unauthorized: Admin role required' }, { status: 401 });
}

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return unauthorized();

  const data = await getAdminData();
  return NextResponse.json({ success: true, ...data });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return unauthorized();

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
  }
  const { action } = body ?? {};

  if (action === 'UPDATE_ORDER_STATUS') {
    const { orderId, status } = body;
    if (typeof orderId !== 'string' || !ORDER_STATUSES.includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid orderId or status' }, { status: 400 });
    }
    const res = await updateOrderStatus(orderId, status as OrderStatus, admin.email);
    return NextResponse.json(res, { status: res.success ? 200 : 404 });
  }

  if (action === 'SAVE_PRODUCT') {
    const { product } = body;
    const price = Number(product?.price);
    const stock = Number(product?.stockCount ?? 0);
    if (
      !product ||
      typeof product.slug !== 'string' ||
      !/^[a-z0-9-]{2,120}$/.test(product.slug) ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return NextResponse.json({ success: false, error: 'Invalid product data' }, { status: 400 });
    }
    const res = await saveProduct(product, admin.email);
    return NextResponse.json(res);
  }

  if (action === 'DELETE_PRODUCT') {
    const { slug } = body;
    if (typeof slug !== 'string' || !slug) {
      return NextResponse.json({ success: false, error: 'Invalid slug' }, { status: 400 });
    }
    const res = await deleteProduct(slug, admin.email);
    return NextResponse.json(res);
  }

  return NextResponse.json({ success: false, error: 'Invalid admin action' }, { status: 400 });
}

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ORDER_NUMBER_REGEX } from '@/lib/order-number';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;

    // Номер заказа содержит 10 криптослучайных символов (~8·10^14 вариантов),
    // поэтому служит секретной ссылкой на заказ и не подбирается перебором.
    if (!ORDER_NUMBER_REGEX.test(orderNumber)) {
      return NextResponse.json({ success: false, error: 'Invalid order number format' }, { status: 400 });
    }

    if (!prisma) {
      return NextResponse.json({ success: false, error: 'Database is not configured' }, { status: 503 });
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true, payments: true },
    });

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    // Return sanitized data without leaking internal sensitive IDs
    return NextResponse.json({
      success: true,
      order: {
        orderNumber: order.orderNumber,
        createdAt: order.createdAt,
        status: order.status,
        customerName: order.customerName,
        deliveryMethod: order.deliveryMethod,
        paymentMethod: order.paymentMethod,
        total: order.total,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        items: order.items.map((i) => ({
          titleRu: i.titleRu,
          titleEn: i.titleEn,
          price: i.price,
          quantity: i.quantity,
          image: i.image,
        })),
      },
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Order lookup error:', error);
    return NextResponse.json({ success: false, error: 'Error finding order' }, { status: 500 });
  }
}

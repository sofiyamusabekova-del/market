import { NextRequest, NextResponse } from 'next/server';
import {
  getPaymentProvider,
  isPaymentTestMode,
  PaymentGatewayType,
  processPaymentEvent,
  SUPPORTED_PROVIDERS,
} from '@/lib/payment';
import { prisma } from '@/lib/prisma';
import { ORDER_NUMBER_REGEX } from '@/lib/order-number';

/**
 * Инициализация оплаты. Сумма и данные покупателя берутся из заказа на сервере,
 * а не из запроса клиента. URL возврата строится сервером (защита от open redirect).
 */
export async function POST(request: NextRequest) {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const orderNumber = String(body?.orderNumber || '');
  const providerName = String(body?.provider || 'test') as PaymentGatewayType;
  const locale = body?.locale === 'en' ? 'en' : 'ru';

  if (!ORDER_NUMBER_REGEX.test(orderNumber)) {
    return NextResponse.json({ success: false, error: 'Invalid order number' }, { status: 400 });
  }
  if (!SUPPORTED_PROVIDERS.includes(providerName)) {
    return NextResponse.json({ success: false, error: 'Unknown payment provider' }, { status: 400 });
  }
  if (providerName === 'test' && !isPaymentTestMode()) {
    return NextResponse.json({ success: false, error: 'Test payments are disabled' }, { status: 403 });
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin).replace(/\/$/, '');
  const returnUrl = `${siteUrl}/${locale}/order/${orderNumber}`;

  // Режим без БД (демо на моках): заказы не сохраняются, допускается только тестовая симуляция.
  if (!prisma) {
    if (providerName !== 'test') {
      return NextResponse.json(
        { success: false, error: 'Online payments require a configured database' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: true, simulated: true, redirectUrl: returnUrl });
  }

  const order = await prisma.order.findUnique({ where: { orderNumber } });
  if (!order) {
    return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
  }
  if (order.status !== 'PENDING' && order.status !== 'PROCESSING') {
    return NextResponse.json({ success: false, error: 'Order is not awaiting payment' }, { status: 409 });
  }

  const provider = getPaymentProvider(providerName);
  const result = await provider.initializePayment({
    orderNumber,
    amount: order.total,
    currency: 'UZS',
    customer: {
      fullName: order.customerName,
      phone: order.customerPhone,
      email: order.customerEmail || undefined,
    },
    returnUrl,
  });

  if (!result.success) {
    return NextResponse.json(result, { status: 502 });
  }

  // Симуляция (тестовый режим): платёж подтверждается сервером, деньги не списываются.
  if (result.simulated) {
    const processed = await processPaymentEvent({
      orderNumber,
      transactionId: result.paymentId,
      provider: 'test',
      status: 'SUCCESS',
    });
    if (!processed.success) {
      return NextResponse.json({ success: false, error: processed.error }, { status: 500 });
    }
    return NextResponse.json({ success: true, simulated: true, redirectUrl: returnUrl });
  }

  return NextResponse.json({ success: true, paymentId: result.paymentId, redirectUrl: result.redirectUrl });
}

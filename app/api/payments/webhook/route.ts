import { NextRequest, NextResponse } from 'next/server';
import {
  getPaymentProvider,
  processPaymentEvent,
  PaymentGatewayType,
  SUPPORTED_PROVIDERS,
} from '@/lib/payment';

/**
 * Webhook платёжных провайдеров: /api/payments/webhook?provider=payme|click|stripe
 * Статус оплаты меняется ТОЛЬКО после проверки подписи провайдера.
 */
export async function POST(request: NextRequest) {
  const providerName = request.nextUrl.searchParams.get('provider') as PaymentGatewayType | null;

  if (!providerName || providerName === 'test' || !SUPPORTED_PROVIDERS.includes(providerName)) {
    return NextResponse.json({ success: false, error: 'Unknown payment provider' }, { status: 400 });
  }

  try {
    // Сырое тело нужно для проверки подписи (Stripe, Click).
    const rawBody = await request.text();
    const provider = getPaymentProvider(providerName);
    const verification = await provider.verifyWebhook({ rawBody, headers: request.headers });

    if (!verification.isValid) {
      return NextResponse.json({ success: false, error: 'Invalid signature' }, { status: 401 });
    }

    if (!verification.orderNumber) {
      return NextResponse.json({ success: false, error: 'Order number missing' }, { status: 400 });
    }

    const result = await processPaymentEvent({
      orderNumber: verification.orderNumber,
      transactionId: verification.transactionId,
      provider: providerName,
      amount: verification.amount,
      status: verification.status || 'PENDING',
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 422 });
    }

    if (providerName === 'payme') {
      return NextResponse.json({
        result: {
          state: verification.status === 'SUCCESS' ? 2 : 1,
          perform_time: Date.now(),
          transaction: verification.transactionId,
        },
      });
    }

    return NextResponse.json({ success: true, processed: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ success: false, error: 'Internal webhook error' }, { status: 500 });
  }
}

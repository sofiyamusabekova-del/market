import crypto from 'crypto';
import { prisma } from './prisma';

export type PaymentGatewayType = 'test' | 'payme' | 'click' | 'stripe' | 'yookassa';

export const SUPPORTED_PROVIDERS: PaymentGatewayType[] = ['test', 'payme', 'click', 'stripe'];

/**
 * Тестовый режим оплаты (PRD: в MVP только симуляция без списания).
 * По умолчанию включён вне production; в production — только при PAYMENT_TEST_MODE=true.
 */
export function isPaymentTestMode(): boolean {
  if (process.env.PAYMENT_TEST_MODE === 'true') return true;
  if (process.env.PAYMENT_TEST_MODE === 'false') return false;
  return process.env.NODE_ENV !== 'production';
}

export interface PaymentInitializationParams {
  orderNumber: string;
  amount: number;
  currency: string;
  customer: {
    fullName: string;
    phone: string;
    email?: string;
  };
  returnUrl: string;
}

export interface PaymentInitResult {
  success: boolean;
  paymentId?: string;
  redirectUrl?: string;
  confirmationToken?: string;
  /** true, если оплата симулирована (без реального шлюза) */
  simulated?: boolean;
  error?: string;
}

export interface WebhookRequest {
  /** Тело запроса как есть — нужно для проверки подписи */
  rawBody: string;
  headers: Headers;
}

export interface WebhookVerificationResult {
  isValid: boolean;
  orderNumber?: string;
  transactionId?: string;
  status?: 'SUCCESS' | 'FAILED' | 'PENDING';
  /** Сумма в UZS, если провайдер её передаёт — сверяется с заказом */
  amount?: number;
  error?: string;
}

export interface IPaymentProvider {
  name: PaymentGatewayType;
  initializePayment(params: PaymentInitializationParams): Promise<PaymentInitResult>;
  verifyWebhook(req: WebhookRequest): Promise<WebhookVerificationResult>;
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

function safeJson(raw: string): any {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function notConfigured(name: string): PaymentInitResult {
  if (isPaymentTestMode()) {
    return new TestPaymentProvider().initializePaymentSync();
  }
  return { success: false, error: `${name} is not configured on the server` };
}

/**
 * Тестовый провайдер: оплата симулируется на сервере (см. /api/payments/init).
 * Через публичный webhook тестовые события НЕ принимаются — иначе любой мог бы
 * отметить заказ оплаченным.
 */
export class TestPaymentProvider implements IPaymentProvider {
  name: PaymentGatewayType = 'test';

  initializePaymentSync(): PaymentInitResult {
    return {
      success: true,
      simulated: true,
      paymentId: `test_tx_${crypto.randomUUID()}`,
    };
  }

  async initializePayment(): Promise<PaymentInitResult> {
    if (!isPaymentTestMode()) {
      return { success: false, error: 'Test payments are disabled' };
    }
    return this.initializePaymentSync();
  }

  async verifyWebhook(): Promise<WebhookVerificationResult> {
    return { isValid: false, error: 'Test provider does not accept webhooks' };
  }
}

/**
 * Payme (Узбекистан). Мерчант-API: JSON-RPC 2.0 с Basic-авторизацией "Paycom:<key>".
 * ВНИМАНИЕ: здесь обрабатывается только PerformTransaction. Перед боевым запуском нужно
 * реализовать полный протокол (CheckPerformTransaction, CreateTransaction, CancelTransaction и т.д.).
 */
export class PaymePaymentProvider implements IPaymentProvider {
  name: PaymentGatewayType = 'payme';

  async initializePayment(params: PaymentInitializationParams): Promise<PaymentInitResult> {
    const merchantId = process.env.PAYME_MERCHANT_ID;
    if (!merchantId) return notConfigured('Payme');

    // Сумма в тийинах (1 UZS = 100 тийин)
    const amountInTiyin = Math.round(params.amount * 100);
    const paymeUrl = `https://checkout.paycom.uz/${Buffer.from(
      `m=${merchantId};ac.order_id=${params.orderNumber};a=${amountInTiyin};c=${params.returnUrl}`
    ).toString('base64')}`;

    return {
      success: true,
      paymentId: `payme_pending_${params.orderNumber}`,
      redirectUrl: paymeUrl,
    };
  }

  async verifyWebhook({ rawBody, headers }: WebhookRequest): Promise<WebhookVerificationResult> {
    const secretKey = process.env.PAYME_SECRET_KEY;
    const auth = headers.get('authorization') || '';
    if (!secretKey) {
      return { isValid: false, error: 'PAYME_SECRET_KEY is not configured' };
    }
    const expected = `Basic ${Buffer.from(`Paycom:${secretKey}`).toString('base64')}`;
    if (!timingSafeEqualStr(auth, expected)) {
      return { isValid: false, error: 'Invalid Payme authorization header' };
    }

    const payload = safeJson(rawBody);
    if (!payload) return { isValid: false, error: 'Invalid JSON' };
    const { method, params } = payload;
    const amount = typeof params?.amount === 'number' ? params.amount / 100 : undefined;

    return {
      isValid: true,
      orderNumber: params?.account?.order_id,
      transactionId: params?.id,
      amount,
      status: method === 'PerformTransaction' ? 'SUCCESS' : 'PENDING',
    };
  }
}

/**
 * Click (Узбекистан). Запросы Prepare/Complete приходят как form-urlencoded
 * с подписью sign_string = md5(click_trans_id + service_id + SECRET_KEY + merchant_trans_id
 * + [merchant_prepare_id для Complete] + amount + action + sign_time).
 */
export class ClickPaymentProvider implements IPaymentProvider {
  name: PaymentGatewayType = 'click';

  async initializePayment(params: PaymentInitializationParams): Promise<PaymentInitResult> {
    const serviceId = process.env.CLICK_SERVICE_ID;
    const merchantId = process.env.CLICK_MERCHANT_ID;
    if (!serviceId || !merchantId) return notConfigured('Click');

    const clickUrl = `https://my.click.uz/services/pay?service_id=${encodeURIComponent(serviceId)}&merchant_id=${encodeURIComponent(merchantId)}&amount=${params.amount}&transaction_param=${encodeURIComponent(params.orderNumber)}&return_url=${encodeURIComponent(params.returnUrl)}`;

    return {
      success: true,
      paymentId: `click_pending_${params.orderNumber}`,
      redirectUrl: clickUrl,
    };
  }

  async verifyWebhook({ rawBody }: WebhookRequest): Promise<WebhookVerificationResult> {
    const secretKey = process.env.CLICK_SECRET_KEY;
    const serviceId = process.env.CLICK_SERVICE_ID;
    if (!secretKey || !serviceId) {
      return { isValid: false, error: 'Click is not configured' };
    }

    const p = new URLSearchParams(rawBody);
    const get = (k: string) => p.get(k) ?? '';
    const action = get('action');

    if (get('service_id') !== serviceId) {
      return { isValid: false, error: 'Unknown service_id' };
    }

    const signSource =
      get('click_trans_id') +
      get('service_id') +
      secretKey +
      get('merchant_trans_id') +
      (action === '1' ? get('merchant_prepare_id') : '') +
      get('amount') +
      action +
      get('sign_time');
    const expected = crypto.createHash('md5').update(signSource).digest('hex');

    if (!timingSafeEqualStr(get('sign_string'), expected)) {
      return { isValid: false, error: 'Invalid Click signature' };
    }

    const error = Number(get('error') || 0);
    return {
      isValid: true,
      orderNumber: get('merchant_trans_id'),
      transactionId: get('click_trans_id'),
      amount: Number(get('amount')),
      status: error < 0 ? 'FAILED' : action === '1' ? 'SUCCESS' : 'PENDING',
    };
  }
}

/**
 * Stripe (международные карты). Webhook проверяется по заголовку Stripe-Signature
 * (HMAC-SHA256 от `${timestamp}.${rawBody}` секретом STRIPE_WEBHOOK_SECRET).
 */
export class StripePaymentProvider implements IPaymentProvider {
  name: PaymentGatewayType = 'stripe';

  async initializePayment(params: PaymentInitializationParams): Promise<PaymentInitResult> {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) return notConfigured('Stripe');

    const uzsPerUsd = Number(process.env.STRIPE_UZS_PER_USD || 0);
    if (params.currency === 'UZS' && !(uzsPerUsd > 0)) {
      return { success: false, error: 'STRIPE_UZS_PER_USD is not configured' };
    }

    try {
      const cents =
        params.currency === 'UZS'
          ? Math.max(100, Math.round((params.amount / uzsPerUsd) * 100))
          : Math.round(params.amount * 100);

      const searchParams = new URLSearchParams({
        'line_items[0][price_data][currency]': 'usd',
        'line_items[0][price_data][product_data][name]': `VoltStore order ${params.orderNumber}`,
        'line_items[0][price_data][unit_amount]': String(cents),
        'line_items[0][quantity]': '1',
        mode: 'payment',
        success_url: `${params.returnUrl}?payment_status=success`,
        cancel_url: `${params.returnUrl}?payment_status=cancelled`,
        'metadata[orderNumber]': params.orderNumber,
      });

      if (params.customer?.email) {
        searchParams.append('customer_email', params.customer.email);
      }

      const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: searchParams.toString(),
      });

      const session = await res.json();
      if (!res.ok || !session.url) {
        console.error('Stripe Checkout creation failed:', session?.error?.message);
        return { success: false, error: 'Failed to initialize Stripe checkout session' };
      }

      return { success: true, paymentId: session.id, redirectUrl: session.url };
    } catch (err) {
      console.error('Stripe initialization error:', err);
      return { success: false, error: 'Error communicating with Stripe API' };
    }
  }

  async verifyWebhook({ rawBody, headers }: WebhookRequest): Promise<WebhookVerificationResult> {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    const sigHeader = headers.get('stripe-signature') || '';
    if (!secret) return { isValid: false, error: 'STRIPE_WEBHOOK_SECRET is not configured' };

    const parts = Object.fromEntries(
      sigHeader.split(',').map((kv) => {
        const i = kv.indexOf('=');
        return [kv.slice(0, i).trim(), kv.slice(i + 1).trim()];
      })
    ) as Record<string, string>;
    const timestamp = Number(parts.t);
    const v1Signatures = sigHeader
      .split(',')
      .filter((kv) => kv.trim().startsWith('v1='))
      .map((kv) => kv.trim().slice(3));

    if (!timestamp || v1Signatures.length === 0) {
      return { isValid: false, error: 'Malformed Stripe-Signature header' };
    }
    if (Math.abs(Date.now() / 1000 - timestamp) > 300) {
      return { isValid: false, error: 'Stripe webhook timestamp outside tolerance' };
    }

    const expected = crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
    if (!v1Signatures.some((sig) => timingSafeEqualStr(sig, expected))) {
      return { isValid: false, error: 'Invalid Stripe signature' };
    }

    const event = safeJson(rawBody);
    const obj = event?.data?.object;
    const paid =
      event?.type === 'checkout.session.completed' && obj?.payment_status === 'paid';
    const failed =
      event?.type === 'checkout.session.expired' ||
      event?.type === 'checkout.session.async_payment_failed';

    return {
      isValid: true,
      orderNumber: obj?.metadata?.orderNumber,
      transactionId: obj?.id,
      status: paid ? 'SUCCESS' : failed ? 'FAILED' : 'PENDING',
    };
  }
}

export function getPaymentProvider(providerName: PaymentGatewayType = 'test'): IPaymentProvider {
  switch (providerName) {
    case 'payme':
      return new PaymePaymentProvider();
    case 'click':
      return new ClickPaymentProvider();
    case 'stripe':
      return new StripePaymentProvider();
    case 'test':
    default:
      return new TestPaymentProvider();
  }
}

/**
 * Идемпотентная обработка события оплаты: повторное событие с тем же transactionId
 * не создаёт второй платёж; сумма сверяется с заказом; оплаченный/отменённый заказ
 * не меняет статус повторно.
 */
export async function processPaymentEvent({
  orderNumber,
  transactionId,
  provider,
  amount,
  status,
}: {
  orderNumber: string;
  transactionId?: string;
  provider: string;
  amount?: number;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
}): Promise<{ success: boolean; idempotent?: boolean; mocked?: boolean; error?: string }> {
  if (!prisma) {
    return { success: true, mocked: true };
  }
  if (!transactionId) {
    return { success: false, error: 'transactionId is required' };
  }

  try {
    const order = await prisma.order.findUnique({ where: { orderNumber } });
    if (!order) {
      return { success: false, error: 'Order not found' };
    }

    if (amount !== undefined && Math.abs(amount - order.total) > 1) {
      return { success: false, error: 'Payment amount does not match order total' };
    }

    const existing = await prisma.payment.findUnique({ where: { transactionId } });
    if (existing && existing.status === 'SUCCESS') {
      return { success: true, idempotent: true };
    }

    await prisma.payment.upsert({
      where: { transactionId },
      update: { status },
      create: {
        orderId: order.id,
        provider,
        transactionId,
        amount: order.total,
        currency: 'UZS',
        status,
      },
    });

    if (status === 'SUCCESS') {
      // Обновляем только заказы, ожидающие оплаты, — не откатываем отправленные/отменённые.
      await prisma.order.updateMany({
        where: { id: order.id, status: { in: ['PENDING', 'PROCESSING'] } },
        data: { status: 'PAID' },
      });
    }

    return { success: true };
  } catch (err) {
    console.error('Error in processPaymentEvent:', err);
    return { success: false, error: 'Failed to process payment event' };
  }
}

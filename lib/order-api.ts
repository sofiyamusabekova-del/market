import { prisma } from './prisma';
import { CustomerInfo, Order, OrderItem } from './store';
import { generateOrderNumber } from './order-number';
import { getDeliveryFee } from './delivery';
import { isDemoCatalog } from './server-api';

interface OrderItemInput {
  productId: string;
  quantity: number;
}

interface ServerOrderInput {
  items: OrderItemInput[];
  customer: CustomerInfo;
}

const DELIVERY_METHODS = ['courier', 'pickup', 'express'] as const;
const PAYMENT_METHODS = ['test_card', 'payme', 'click', 'stripe', 'cash'] as const;
const MAX_QTY_PER_ITEM = 20;
const MAX_LINES = 50;

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

/** Серверная валидация: клиентской проверке формы доверять нельзя. */
function validateInput(input: ServerOrderInput):
  | { ok: true; items: OrderItemInput[]; customer: CustomerInfo }
  | { ok: false; error: string } {
  if (!input || !Array.isArray(input.items) || input.items.length === 0) {
    return { ok: false, error: 'Order must contain at least 1 item' };
  }
  if (input.items.length > MAX_LINES) {
    return { ok: false, error: 'Too many items in order' };
  }

  // Объединяем повторяющиеся позиции
  const merged = new Map<string, number>();
  for (const item of input.items) {
    const qty = Number(item?.quantity);
    if (typeof item?.productId !== 'string' || !Number.isInteger(qty) || qty < 1) {
      return { ok: false, error: 'Invalid item' };
    }
    merged.set(item.productId, (merged.get(item.productId) || 0) + qty);
  }
  for (const qty of merged.values()) {
    if (qty > MAX_QTY_PER_ITEM) return { ok: false, error: 'Quantity limit exceeded' };
  }

  const c = input.customer || ({} as CustomerInfo);
  const deliveryMethod = c.deliveryMethod;
  const paymentMethod = c.paymentMethod;
  if (!DELIVERY_METHODS.includes(deliveryMethod) || !PAYMENT_METHODS.includes(paymentMethod)) {
    return { ok: false, error: 'Invalid delivery or payment method' };
  }

  const customer: CustomerInfo = {
    fullName: str(c.fullName, 120),
    phone: str(c.phone, 32),
    email: str(c.email, 160),
    city: str(c.city, 80),
    address: str(c.address, 300),
    deliveryMethod,
    paymentMethod,
    notes: str(c.notes, 1000) || undefined,
  };

  if (customer.fullName.length < 2) return { ok: false, error: 'Name is required' };
  if (customer.phone.replace(/\D/g, '').length < 9) return { ok: false, error: 'Valid phone is required' };
  if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    return { ok: false, error: 'Invalid email' };
  }
  if (deliveryMethod !== 'pickup' && customer.address.length < 5) {
    return { ok: false, error: 'Delivery address is required' };
  }

  return {
    ok: true,
    items: [...merged.entries()].map(([productId, quantity]) => ({ productId, quantity })),
    customer,
  };
}

export async function createServerOrder(input: ServerOrderInput): Promise<{
  success: boolean;
  order?: Order;
  error?: string;
}> {
  const validated = validateInput(input);
  if (!validated.ok) {
    return { success: false, error: validated.error };
  }
  const { items, customer } = validated;

  const orderNumber = generateOrderNumber();
  const deliveryFee = getDeliveryFee(customer.deliveryMethod);

  // Заказ создаётся всегда в статусе "ожидает оплаты"; оплаченным его делает только
  // подтверждённое платёжное событие (lib/payment.ts → processPaymentEvent).
  //
  // Витрина показывает демо-каталог, пока в базе нет товаров (см. isDemoCatalog). Тогда
  // цены и наличие проверяются по тому же демо-каталогу, а сам заказ всё равно сохраняется
  // в базу (если она подключена), чтобы работали оплата, страница заказа и админка.
  if (!prisma || (await isDemoCatalog())) {
    return createDemoCatalogOrder(items, customer, orderNumber, deliveryFee);
  }

  const db = prisma;
  const reserved: OrderItemInput[] = [];
  const releaseReserved = async () => {
    for (const r of reserved) {
      await db.product
        .update({ where: { id: r.productId }, data: { stockCount: { increment: r.quantity } } })
        .catch((e) => console.error('Failed to release stock for', r.productId, e));
    }
  };

  try {
    const dbProducts = await db.product.findMany({
      where: { id: { in: items.map((i) => i.productId) } },
      include: { images: { orderBy: { order: 'asc' } } },
    });

    let subtotal = 0;
    const verifiedOrderItems: {
      productId: string;
      titleRu: string;
      titleEn: string;
      price: number;
      quantity: number;
      image: string;
    }[] = [];
    const clientOrderItems: OrderItem[] = [];

    for (const item of items) {
      const dbProd = dbProducts.find((p) => p.id === item.productId);
      if (!dbProd || !dbProd.inStock) {
        throw new Error(`Product ${item.productId} is no longer available`);
      }
      subtotal += dbProd.price * item.quantity;
      verifiedOrderItems.push({
        productId: dbProd.id,
        titleRu: dbProd.titleRu,
        titleEn: dbProd.titleEn,
        price: dbProd.price,
        quantity: item.quantity,
        image: dbProd.images[0]?.url || '',
      });
      clientOrderItems.push({
        id: dbProd.id,
        slug: dbProd.slug,
        title: { ru: dbProd.titleRu, en: dbProd.titleEn },
        price: dbProd.price,
        quantity: item.quantity,
        image: dbProd.images[0]?.url || '',
      });
    }

    // Атомарное резервирование остатков: списываем, только если хватает товара.
    // Это исключает продажу в минус при одновременных заказах (HTTP-адаптер Neon
    // не поддерживает интерактивные транзакции, поэтому при сбое делаем компенсацию).
    for (const item of items) {
      const res = await db.product.updateMany({
        where: { id: item.productId, stockCount: { gte: item.quantity } },
        data: { stockCount: { decrement: item.quantity } },
      });
      if (res.count === 0) {
        const p = dbProducts.find((x) => x.id === item.productId);
        throw new Error(`Insufficient stock for ${p?.titleRu ?? item.productId}`);
      }
      reserved.push(item);
    }

    const total = subtotal + deliveryFee;

    const created = await db.order.create({
      data: {
        orderNumber,
        customerName: customer.fullName,
        customerPhone: customer.phone,
        customerEmail: customer.email || undefined,
        city: customer.city,
        address: customer.address,
        deliveryMethod: customer.deliveryMethod,
        paymentMethod: customer.paymentMethod,
        subtotal,
        discount: 0,
        deliveryFee,
        total,
        status: 'PENDING',
        notes: customer.notes || undefined,
        items: { create: verifiedOrderItems },
      },
    });

    // Помечаем закончившиеся товары
    await db.product.updateMany({
      where: { id: { in: items.map((i) => i.productId) }, stockCount: { lte: 0 } },
      data: { inStock: false },
    });

    const orderResult: Order = {
      orderNumber: created.orderNumber,
      createdAt: created.createdAt.toISOString(),
      items: clientOrderItems,
      customer,
      subtotal,
      discount: 0,
      deliveryFee,
      total,
      status: 'pending',
    };

    import('./telegram-bot').then(({ sendTelegramOrderNotification }) => {
      sendTelegramOrderNotification({ order: orderResult, paymentStatus: orderResult.status as any }).catch(() => {});
    });

    return { success: true, order: orderResult };
  } catch (error: any) {
    await releaseReserved();
    console.error('Order creation error:', error);
    const message = typeof error?.message === 'string' && /stock|available/i.test(error.message)
      ? error.message
      : 'Failed to place order';
    return { success: false, error: message };
  }
}

/**
 * Заказ по демо-каталогу (mocks/products.ts). Цены, наличие и остаток берутся на сервере
 * из того же набора, что видит витрина. Остатки демо-товаров нигде не хранятся, поэтому
 * не списываются: проверяется только, что количество не превышает stockCount.
 * Если база подключена, заказ сохраняется в неё (без ссылки на товар: productId = null).
 */
async function createDemoCatalogOrder(
  items: OrderItemInput[],
  customer: CustomerInfo,
  orderNumber: string,
  deliveryFee: number
): Promise<{ success: boolean; order?: Order; error?: string }> {
  const { mockProducts } = await import('@/mocks/products');
  let subtotal = 0;
  const orderItems: OrderItem[] = [];

  for (const item of items) {
    const prod = mockProducts.find((p) => p.id === item.productId);
    if (!prod || !prod.inStock) {
      return { success: false, error: `Product ${item.productId} is no longer available` };
    }
    if (item.quantity > prod.stockCount) {
      return { success: false, error: `Insufficient stock for ${prod.title.ru}` };
    }
    subtotal += prod.price * item.quantity;
    orderItems.push({
      id: prod.id,
      slug: prod.slug,
      title: prod.title,
      price: prod.price,
      quantity: item.quantity,
      image: prod.images[0] || '',
    });
  }

  const total = subtotal + deliveryFee;
  let createdAt = new Date().toISOString();

  if (prisma) {
    try {
      const created = await prisma.order.create({
        data: {
          orderNumber,
          customerName: customer.fullName,
          customerPhone: customer.phone,
          customerEmail: customer.email || undefined,
          city: customer.city,
          address: customer.address,
          deliveryMethod: customer.deliveryMethod,
          paymentMethod: customer.paymentMethod,
          subtotal,
          discount: 0,
          deliveryFee,
          total,
          status: 'PENDING',
          notes: customer.notes || undefined,
          items: {
            create: orderItems.map((i) => ({
              titleRu: i.title.ru,
              titleEn: i.title.en,
              price: i.price,
              quantity: i.quantity,
              image: i.image,
            })),
          },
        },
      });
      createdAt = created.createdAt.toISOString();
    } catch (error) {
      console.error('Order creation error (demo catalog):', error);
      return { success: false, error: 'Failed to place order' };
    }
  }

  const order: Order = {
    orderNumber,
    createdAt,
    items: orderItems,
    customer,
    subtotal,
    discount: 0,
    deliveryFee,
    total,
    status: 'pending',
  };

  if (prisma) {
    import('./telegram-bot').then(({ sendTelegramOrderNotification }) => {
      sendTelegramOrderNotification({ order, paymentStatus: order.status as any }).catch(() => {});
    });
  }

  return { success: true, order };
}

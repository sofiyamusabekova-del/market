import { Order } from './store';

interface TelegramNotificationPayload {
  chatId?: string | number;
  order: Order;
  paymentStatus?: 'pending' | 'paid';
}

/**
 * Sends order receipt and status update notification via Telegram Bot API
 */
export async function sendTelegramOrderNotification({
  chatId,
  order,
  paymentStatus = 'pending',
}: TelegramNotificationPayload): Promise<{ success: boolean; error?: string }> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const targetChatId = chatId || process.env.TELEGRAM_ADMIN_CHAT_ID;

  if (!botToken || !targetChatId) {
    console.log('[Telegram Notification Simulated]:', {
      orderNumber: order.orderNumber,
      total: order.total,
      targetChatId: targetChatId || 'Not configured',
    });
    return { success: true };
  }

  try {
    const isPaid = paymentStatus === 'paid' || order.status === 'paid';
    const statusEmoji = isPaid ? '✅ ОПЛАЧЕН' : '⏳ ОЖИДАЕТ ОПЛАТЫ';
    const itemsText = order.items
      .map(
        (it) =>
          `• <b>${it.title.ru || it.title}</b> × ${it.quantity} шт. (${it.price.toLocaleString('ru-RU')} UZS)`
      )
      .join('\n');

    const message = `
🛍 <b>Заказ #${order.orderNumber}</b>
Статус: <b>${statusEmoji}</b>

👤 <b>Покупатель:</b> ${order.customer.fullName}
📞 <b>Телефон:</b> ${order.customer.phone}
📍 <b>Адрес:</b> ${order.customer.city}, ${order.customer.address}
💳 <b>Оплата:</b> ${order.customer.paymentMethod}

📦 <b>Состав заказа:</b>
${itemsText}

💰 <b>Сумма к оплате:</b> <b>${order.total.toLocaleString('ru-RU')} UZS</b>
<i>Благодарим за покупку в VOLT Store!</i>
`.trim();

    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: targetChatId,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    const data = await response.json();
    if (!data.ok) {
      console.error('Telegram Bot sendMessage error:', data);
      return { success: false, error: data.description };
    }

    return { success: true };
  } catch (err: any) {
    console.error('Failed to send Telegram notification:', err);
    return { success: false, error: err.message };
  }
}

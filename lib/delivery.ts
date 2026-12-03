export type DeliveryMethod = 'courier' | 'pickup' | 'express';

/**
 * Стоимость доставки в UZS. Единый источник для клиента (отображение) и сервера (расчёт).
 * Значения можно переопределить переменными окружения (условия подтверждает владелец — PRD §8).
 */
export const DELIVERY_FEES: Record<DeliveryMethod, number> = {
  courier: Number(process.env.NEXT_PUBLIC_DELIVERY_FEE_COURIER ?? 25000),
  express: Number(process.env.NEXT_PUBLIC_DELIVERY_FEE_EXPRESS ?? 50000),
  pickup: 0,
};

export function getDeliveryFee(method: DeliveryMethod): number {
  return DELIVERY_FEES[method] ?? 0;
}

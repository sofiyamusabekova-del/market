// Алфавит без похожих символов (0/O, 1/I/L), 31 символ.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const SUFFIX_LENGTH = 10; // 31^10 ≈ 8·10^14 вариантов — перебор номеров непрактичен

/** Формат: VLT-YYYYMMDD-XXXXXXXXXX */
export const ORDER_NUMBER_REGEX = /^VLT-\d{8}-[A-HJKMNP-Z2-9]{10}$/;

/** Криптостойкий номер заказа. Работает и на сервере (Node 19+), и в браузере. */
export function generateOrderNumber(date = new Date()): string {
  const bytes = new Uint8Array(SUFFIX_LENGTH);
  globalThis.crypto.getRandomValues(bytes);
  // 31 * 8 = 248 ≤ 256: отбрасываем значения ≥ 248, чтобы не было смещения распределения.
  let suffix = '';
  let i = 0;
  while (suffix.length < SUFFIX_LENGTH) {
    if (i >= bytes.length) {
      globalThis.crypto.getRandomValues(bytes);
      i = 0;
    }
    const b = bytes[i++];
    if (b < 248) suffix += ALPHABET[b % ALPHABET.length];
  }
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  return `VLT-${dateStr}-${suffix}`;
}

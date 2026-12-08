import { ProductAttribute } from '@/types';

type Locale = 'ru' | 'en';

/**
 * Groups the product's real attributes by their (Russian) name.
 * Only attributes that exist in the data are shown; unknown names go to "Other".
 */
const GROUPS: { key: string; title: Record<Locale, string>; names: string[] }[] = [
  { key: 'general', title: { ru: 'Основное', en: 'General' }, names: ['Бренд', 'Тип', 'Модель'] },
  { key: 'display', title: { ru: 'Дисплей', en: 'Display' }, names: ['Экран', 'Диагональ', 'Разрешение', 'Панель', 'Дисплей'] },
  { key: 'cpu', title: { ru: 'Процессор', en: 'Processor' }, names: ['Процессор', 'Чип', 'Видеокарта'] },
  { key: 'camera', title: { ru: 'Камера', en: 'Camera' }, names: ['Камера', 'Основная камера', 'Фронтальная камера'] },
  { key: 'memory', title: { ru: 'Память', en: 'Memory' }, names: ['Память', 'Накопитель', 'Оперативная память'] },
  { key: 'battery', title: { ru: 'Аккумулятор', en: 'Battery' }, names: ['Аккумулятор', 'Время работы', 'Батарея'] },
  { key: 'connect', title: { ru: 'Подключения', en: 'Connectivity' }, names: ['Подключения', 'Bluetooth', 'Wi-Fi', 'Разъёмы'] },
  { key: 'body', title: { ru: 'Размеры и материалы', en: 'Size and materials' }, names: ['Корпус', 'Размеры', 'Вес', 'Водонепроницаемость', 'Материал'] },
];

export function groupSpecs(attributes: ProductAttribute[], locale: Locale) {
  const clean = attributes.filter((a) => a.name.ru && a.value.ru);
  const used = new Set<ProductAttribute>();
  const groups = GROUPS.map((g) => {
    const items = clean.filter((a) => g.names.includes(a.name.ru));
    items.forEach((a) => used.add(a));
    return { key: g.key, title: g.title[locale], items };
  }).filter((g) => g.items.length > 0);

  const rest = clean.filter((a) => !used.has(a));
  if (rest.length) groups.push({ key: 'other', title: locale === 'ru' ? 'Прочее' : 'Other', items: rest });
  return groups;
}

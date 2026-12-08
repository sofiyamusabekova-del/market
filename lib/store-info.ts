/**
 * Single source of store contact details.
 *
 * TODO(owner): confirm every value below. The site used to show conflicting data
 * (hours 10–22 vs 09–21, address 107Б vs 42). Values here are the ones most pages agreed on.
 * TODO(owner): social links are not known — add them here (Telegram, Instagram) when available.
 */
export const storeInfo = {
  name: 'VOLT STORE',
  // Non-breaking spaces and word joiners keep the number on one line
  phone: '+998 (71) 200⁠-⁠00⁠-⁠00',
  phoneHref: 'tel:+998712000000',
  email: 'support@voltstore.uz',
  salesEmail: 'sales@voltstore.uz',
  address: {
    ru: 'Ташкент, ул. Амира Темура, 107Б',
    en: 'Tashkent, 107B Amir Temur St.',
  },
  landmark: {
    ru: 'Ориентир: станция метро «Бодомзор»',
    en: 'Landmark: Bodomzor metro station',
  },
  /**
   * TODO(owner): set to true once the showroom address is confirmed (the site also showed "42").
   * Only then the contacts page shows the map and the "Build a route" link.
   */
  addressConfirmed: false,
  /** Used for the route link when addressConfirmed is true */
  mapQuery: 'Ташкент, улица Амира Темура, 107Б',
  hours: {
    showroom: { ru: 'Шоурум: ежедневно 10:00⁠–⁠22:00', en: 'Showroom: daily 10:00⁠–⁠22:00' },
    support: { ru: 'Поддержка: ежедневно 09:00⁠–⁠21:00', en: 'Support: daily 09:00⁠–⁠21:00' },
    supportShort: { ru: 'Ежедневно 09:00⁠–⁠21:00', en: 'Daily 09:00⁠–⁠21:00' },
  },
  socials: [] as { label: string; href: string }[],
} as const;

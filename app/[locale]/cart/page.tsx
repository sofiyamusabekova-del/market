import React from 'react';
import type { Metadata } from 'next';
import { Locale } from '@/lib/i18n';
import { CartView } from './CartView';

interface CartPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: CartPageProps): Promise<Metadata> {
  const en = (await params).locale === 'en';
  return { title: en ? 'Bag' : 'Корзина', robots: { index: false, follow: true } };
}

export default async function CartPage({ params }: CartPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';

  return <CartView locale={locale} />;
}

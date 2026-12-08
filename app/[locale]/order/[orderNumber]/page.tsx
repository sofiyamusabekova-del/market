import React from 'react';
import type { Metadata } from 'next';
import { Locale } from '@/lib/i18n';
import { OrderDetailView } from './OrderDetailView';

interface OrderPageProps {
  params: Promise<{ locale: string; orderNumber: string }>;
}

// The order number works as a private link: never index it, never leak it in the Referer header
export async function generateMetadata({ params }: OrderPageProps): Promise<Metadata> {
  const en = (await params).locale === 'en';
  return {
    title: en ? 'Order' : 'Заказ',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
  };
}

export default async function OrderPage({ params }: OrderPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const orderNumber = resolvedParams.orderNumber;

  return <OrderDetailView orderNumber={orderNumber} locale={locale} />;
}

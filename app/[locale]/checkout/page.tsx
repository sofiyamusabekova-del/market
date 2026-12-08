import React from 'react';
import type { Metadata } from 'next';
import { Locale } from '@/lib/i18n';
import { CheckoutView } from './CheckoutView';

interface CheckoutPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: CheckoutPageProps): Promise<Metadata> {
  const en = (await params).locale === 'en';
  return { title: en ? 'Checkout' : 'Оформление заказа', robots: { index: false, follow: false } };
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';

  return <CheckoutView locale={locale} />;
}

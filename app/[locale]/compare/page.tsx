import React from 'react';
import type { Metadata } from 'next';
import { Locale } from '@/lib/i18n';
import { getCategories, getProducts } from '@/lib/server-api';
import CompareClient from './CompareClient';

interface ComparePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: ComparePageProps): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === 'en' ? 'Compare' : 'Сравнение', robots: { index: false } };
}

export default async function ComparePage({ params }: ComparePageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return <CompareClient locale={locale} products={products} categories={categories} />;
}

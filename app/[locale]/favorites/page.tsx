import React from 'react';
import type { Metadata } from 'next';
import { Locale } from '@/lib/i18n';
import { getProducts } from '@/lib/server-api';
import FavoritesClient from './FavoritesClient';

interface FavoritesPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: FavoritesPageProps): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === 'en' ? 'Favorites' : 'Избранное', robots: { index: false } };
}

export default async function FavoritesPage({ params }: FavoritesPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const products = await getProducts();

  return <FavoritesClient locale={locale} products={products} />;
}

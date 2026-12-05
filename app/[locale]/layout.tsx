import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Toaster } from '@/components/ui/Toaster';
import { RevealObserver } from '@/components/ui/RevealObserver';
import { Locale } from '@/lib/i18n';
import { getCategories } from '@/lib/server-api';

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';
  const categories = await getCategories();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header locale={locale} categories={categories} />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer locale={locale} categories={categories} />
      <Toaster locale={locale} />
      <RevealObserver />
    </div>
  );
}

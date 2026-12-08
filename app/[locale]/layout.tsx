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
      <a href="#main" className="skip-link">
        {locale === 'en' ? 'Skip to content' : 'Перейти к содержимому'}
      </a>
      <Header locale={locale} categories={categories} />
      {/* At least one screen tall: the footer starts below the fold, so content that
          streams in or renders after mount (cart from localStorage) doesn't shove it (CLS). */}
      <main id="main" tabIndex={-1} style={{ flex: 1, minHeight: '100vh', outline: 'none' }}>
        {children}
      </main>
      <Footer locale={locale} categories={categories} />
      <Toaster locale={locale} />
      <RevealObserver />
    </div>
  );
}

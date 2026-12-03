import React from 'react';
import { Locale } from '@/lib/i18n';
import { AdminView } from './AdminView';
import { AdminGate } from './AdminGate';
import { getAdminData } from '@/lib/admin-api';
import { getAdminIdentity } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

interface AdminPageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminPage({ params }: AdminPageProps) {
  const resolvedParams = await params;
  const locale: Locale = resolvedParams.locale === 'en' ? 'en' : 'ru';

  // Права проверяются на сервере ДО загрузки данных: без роли admin данные не попадают в HTML.
  const admin = await getAdminIdentity();
  if (!admin) {
    return <AdminGate locale={locale} />;
  }

  const initialData = await getAdminData();
  return <AdminView locale={locale} initialData={initialData} />;
}

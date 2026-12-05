'use client';

import React from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { Lock } from 'lucide-react';
import { Locale } from '@/lib/i18n';
import { Button } from '@/components/ui/Button';
import styles from './admin.module.css';

export const AdminGate: React.FC<{ locale: Locale }> = ({ locale }) => {
  const { status } = useSession();
  const ru = locale === 'ru';
  const signedIn = status === 'authenticated';

  return (
    <div className="container">
      <div className={styles.gate}>
        <span className={styles.gateIcon}>
          <Lock size={24} strokeWidth={1.75} />
        </span>
        <h1>{ru ? 'Панель управления' : 'Admin dashboard'}</h1>
        <p>
          {signedIn
            ? ru
              ? 'У вашей учётной записи нет прав администратора.'
              : 'Your account does not have administrator access.'
            : ru
              ? 'Войдите учётной записью администратора.'
              : 'Sign in with an administrator account.'}
        </p>
        {signedIn ? (
          <Button variant="secondary" size="lg" fullWidth onClick={() => signOut()}>
            <span>{ru ? 'Выйти и войти другим аккаунтом' : 'Sign out and switch account'}</span>
          </Button>
        ) : (
          <Button variant="primary" size="lg" fullWidth onClick={() => signIn('google')}>
            <span>{ru ? 'Войти через Google' : 'Sign in with Google'}</span>
          </Button>
        )}
      </div>
    </div>
  );
};

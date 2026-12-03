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
    <div className={`container ${styles.adminContainer}`} style={{ maxWidth: '440px', margin: '4rem auto' }}>
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-xl)',
          padding: '2.5rem',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'rgba(6, 182, 212, 0.1)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-cyan)',
            marginBottom: '1.25rem',
          }}
        >
          <Lock size={28} />
        </div>
        <h1 style={{ marginBottom: '0.5rem', fontSize: '1.5rem' }}>VOLT ADMIN</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2rem' }}>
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

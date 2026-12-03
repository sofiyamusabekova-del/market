import './globals.css';
import { headers } from 'next/headers';
import { metadata as siteMetadata } from '@/lib/metadata';
import { StoreProvider } from '@/lib/store';
import { AuthProvider } from '@/components/providers/AuthProvider';

import Script from 'next/script';
import { TelegramProvider } from '@/lib/telegram-context';

export const metadata = siteMetadata;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = (await headers()).get('x-locale') === 'en' ? 'en' : 'ru';

  return (
    <html lang={locale}>
      <head>
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
      </head>
      <body>
        <AuthProvider>
          <TelegramProvider>
            <StoreProvider>{children}</StoreProvider>
          </TelegramProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

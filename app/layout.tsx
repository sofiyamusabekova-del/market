import './globals.css';
import { headers } from 'next/headers';
import { Inter, Manrope } from 'next/font/google';
import { metadata as siteMetadata } from '@/lib/metadata';
import { StoreProvider } from '@/lib/store';
import { AuthProvider } from '@/components/providers/AuthProvider';

import Script from 'next/script';
import { TelegramProvider } from '@/lib/telegram-context';

export const metadata = siteMetadata;

export const viewport = { themeColor: '#ffffff' };

const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' });
const manrope = Manrope({ subsets: ['latin', 'cyrillic'], variable: '--font-manrope', display: 'swap' });

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = (await headers()).get('x-locale') === 'en' ? 'en' : 'ru';

  return (
    // telegram-web-app.js writes CSS variables onto <html> before hydration
    <html lang={locale} className={`${inter.variable} ${manrope.variable}`} suppressHydrationWarning>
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

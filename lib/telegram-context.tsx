'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { TelegramUser } from '@/lib/telegram-auth';

interface TelegramContextType {
  isTelegram: boolean;
  user: TelegramUser | null;
  initData: string;
  themeParams: Record<string, string>;
  isExpanded: boolean;
  expand: () => void;
  close: () => void;
  ready: () => void;
  hapticFeedback: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
    selectionChanged: () => void;
  };
  mainButton: {
    setText: (text: string) => void;
    show: () => void;
    hide: () => void;
    enable: () => void;
    disable: () => void;
    showProgress: (leaveActive?: boolean) => void;
    hideProgress: () => void;
    onClick: (cb: () => void) => () => void;
  };
  backButton: {
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => () => void;
  };
}

const TelegramContext = createContext<TelegramContextType>({
  isTelegram: false,
  user: null,
  initData: '',
  themeParams: {},
  isExpanded: false,
  expand: () => {},
  close: () => {},
  ready: () => {},
  hapticFeedback: {
    impactOccurred: () => {},
    notificationOccurred: () => {},
    selectionChanged: () => {},
  },
  mainButton: {
    setText: () => {},
    show: () => {},
    hide: () => {},
    enable: () => {},
    disable: () => {},
    showProgress: () => {},
    hideProgress: () => {},
    onClick: () => () => {},
  },
  backButton: {
    show: () => {},
    hide: () => {},
    onClick: () => () => {},
  },
});

export const TelegramProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isTelegram, setIsTelegram] = useState(false);
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [initData, setInitData] = useState('');
  const [themeParams, setThemeParams] = useState<Record<string, string>>({});
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Check if running inside Telegram WebApp
    const tg = (window as any).Telegram?.WebApp;

    if (tg && tg.initData) {
      setIsTelegram(true);
      setInitData(tg.initData);
      setThemeParams(tg.themeParams || {});
      setIsExpanded(tg.isExpanded || false);

      // Apply Telegram ThemeParams to CSS variables seamlessly
      const root = document.documentElement;
      if (tg.themeParams) {
        if (tg.themeParams.bg_color) {
          root.style.setProperty('--bg-primary', tg.themeParams.bg_color);
        }
        if (tg.themeParams.secondary_bg_color) {
          root.style.setProperty('--bg-secondary', tg.themeParams.secondary_bg_color);
          root.style.setProperty('--bg-card', tg.themeParams.secondary_bg_color);
          root.style.setProperty('--bg-input', tg.themeParams.secondary_bg_color);
        }
        if (tg.themeParams.text_color) {
          root.style.setProperty('--text-primary', tg.themeParams.text_color);
        }
        if (tg.themeParams.hint_color) {
          root.style.setProperty('--text-secondary', tg.themeParams.hint_color);
          root.style.setProperty('--text-muted', tg.themeParams.hint_color);
        }
        if (tg.themeParams.button_color) {
          root.style.setProperty('--accent-primary', tg.themeParams.button_color);
        }
        if (tg.themeParams.link_color) {
          root.style.setProperty('--accent-cyan', tg.themeParams.link_color);
        }
      }

      // Tell Telegram that the WebApp is loaded and ready to be shown
      tg.ready();

      // Attempt to expand to full height
      try {
        tg.expand();
        setIsExpanded(true);
      } catch {}

      // Authenticate with backend and link account
      fetch('/api/auth/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData: tg.initData }),
      })
        .then((r) => r.json())
        .then((res) => {
          if (res.success && res.user) {
            setUser({
              id: res.user.telegramId,
              first_name: res.user.fullName?.split(' ')[0] || 'Telegram User',
              username: res.user.username,
              photo_url: res.user.photoUrl,
            });
          }
        })
        .catch((err) => console.warn('Telegram auth sync error:', err));
    }
  }, []);

  const expand = () => {
    if (typeof window !== 'undefined') {
      (window as any).Telegram?.WebApp?.expand();
      setIsExpanded(true);
    }
  };

  const close = () => {
    if (typeof window !== 'undefined') {
      (window as any).Telegram?.WebApp?.close();
    }
  };

  const ready = () => {
    if (typeof window !== 'undefined') {
      (window as any).Telegram?.WebApp?.ready();
    }
  };

  const hapticFeedback = {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => {
      try {
        (window as any).Telegram?.WebApp?.HapticFeedback?.impactOccurred(style);
      } catch {}
    },
    notificationOccurred: (type: 'error' | 'success' | 'warning') => {
      try {
        (window as any).Telegram?.WebApp?.HapticFeedback?.notificationOccurred(type);
      } catch {}
    },
    selectionChanged: () => {
      try {
        (window as any).Telegram?.WebApp?.HapticFeedback?.selectionChanged();
      } catch {}
    },
  };

  const mainButton = {
    setText: (text: string) => {
      try {
        (window as any).Telegram?.WebApp?.MainButton?.setText(text);
      } catch {}
    },
    show: () => {
      try {
        (window as any).Telegram?.WebApp?.MainButton?.show();
      } catch {}
    },
    hide: () => {
      try {
        (window as any).Telegram?.WebApp?.MainButton?.hide();
      } catch {}
    },
    enable: () => {
      try {
        (window as any).Telegram?.WebApp?.MainButton?.enable();
      } catch {}
    },
    disable: () => {
      try {
        (window as any).Telegram?.WebApp?.MainButton?.disable();
      } catch {}
    },
    showProgress: (leaveActive?: boolean) => {
      try {
        (window as any).Telegram?.WebApp?.MainButton?.showProgress(leaveActive);
      } catch {}
    },
    hideProgress: () => {
      try {
        (window as any).Telegram?.WebApp?.MainButton?.hideProgress();
      } catch {}
    },
    onClick: (cb: () => void) => {
      const mb = (window as any).Telegram?.WebApp?.MainButton;
      if (mb) {
        mb.onClick(cb);
        return () => {
          try {
            mb.offClick(cb);
          } catch {}
        };
      }
      return () => {};
    },
  };

  const backButton = {
    show: () => {
      try {
        (window as any).Telegram?.WebApp?.BackButton?.show();
      } catch {}
    },
    hide: () => {
      try {
        (window as any).Telegram?.WebApp?.BackButton?.hide();
      } catch {}
    },
    onClick: (cb: () => void) => {
      const bb = (window as any).Telegram?.WebApp?.BackButton;
      if (bb) {
        bb.onClick(cb);
        return () => {
          try {
            bb.offClick(cb);
          } catch {}
        };
      }
      return () => {};
    },
  };

  return (
    <TelegramContext.Provider
      value={{
        isTelegram,
        user,
        initData,
        themeParams,
        isExpanded,
        expand,
        close,
        ready,
        hapticFeedback,
        mainButton,
        backButton,
      }}
    >
      {children}
    </TelegramContext.Provider>
  );
};

export function useTelegram() {
  return useContext(TelegramContext);
}

import crypto from 'crypto';
import { getServerSession } from 'next-auth';
import type { NextRequest } from 'next/server';
import { authOptions } from './auth';

export interface AdminIdentity {
  email: string;
  name: string;
}

function adminEmailAllowList(): string[] {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

/**
 * Проверяет права администратора по серверной сессии NextAuth.
 * Админ — пользователь с ролью ADMIN в БД либо с email из ADMIN_EMAILS.
 * Демо-вход (provider "demo-google") администратором не бывает никогда.
 */
export async function getAdminIdentity(): Promise<AdminIdentity | null> {
  const session = await getServerSession(authOptions);
  const user = session?.user as
    | { email?: string | null; name?: string | null; role?: string; provider?: string }
    | undefined;

  if (!user?.email || user.provider === 'demo-google') return null;

  const email = user.email.toLowerCase();
  const isAdmin = user.role === 'ADMIN' || adminEmailAllowList().includes(email);
  return isAdmin ? { email, name: user.name || email } : null;
}

/**
 * Для API: сессия администратора или сервисный ключ ADMIN_API_KEY
 * (заголовок `Authorization: Bearer <key>`, для скриптов и интеграций).
 */
export async function requireAdmin(req: NextRequest): Promise<AdminIdentity | null> {
  const apiKey = process.env.ADMIN_API_KEY;
  const header = req.headers.get('authorization');
  if (apiKey && apiKey.length >= 32 && header?.startsWith('Bearer ')) {
    if (safeEqual(header.slice(7), apiKey)) {
      return { email: 'api-key', name: 'API key' };
    }
  }
  return getAdminIdentity();
}

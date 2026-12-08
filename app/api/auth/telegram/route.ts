import { NextRequest, NextResponse } from 'next/server';
import { validateTelegramInitData } from '@/lib/telegram-auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { initData } = await request.json();

    if (!initData) {
      return NextResponse.json({ success: false, error: 'initData is required' }, { status: 400 });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN || '';
    const validation = validateTelegramInitData(initData, botToken);

    if (!validation.isValid || !validation.data?.user) {
      return NextResponse.json(
        { success: false, error: validation.error || 'Invalid Telegram credentials' },
        { status: 401 }
      );
    }

    const tgUser = validation.data.user;
    const providerAccountId = String(tgUser.id);
    const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ');

    let dbUser = null;

    if (prisma) {
      // 1. Look up existing connected Telegram Account
      const existingAccount = await prisma.account.findUnique({
        where: {
          provider_providerAccountId: {
            provider: 'telegram',
            providerAccountId,
          },
        },
        include: { user: true },
      });

      if (existingAccount) {
        dbUser = existingAccount.user;
      } else {
        // 2. Create or link user in database
        dbUser = await prisma.user.create({
          data: {
            fullName: fullName || `Telegram User #${tgUser.id}`,
            role: 'CUSTOMER',
            accounts: {
              create: {
                type: 'oauth',
                provider: 'telegram',
                providerAccountId,
              },
            },
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      user: {
        id: dbUser ? dbUser.id : `tg_${tgUser.id}`,
        telegramId: tgUser.id,
        username: tgUser.username,
        fullName,
        photoUrl: tgUser.photo_url,
      },
    });
  } catch (error) {
    console.error('Telegram auth endpoint error:', error);
    // Generic message only: internal error text must not reach the client
    return NextResponse.json({ success: false, error: 'Server error verifying Telegram user' }, { status: 500 });
  }
}

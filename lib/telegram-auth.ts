import crypto from 'crypto';

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string;
}

export interface ValidatedTelegramInitData {
  user?: TelegramUser;
  auth_date: number;
  query_id?: string;
  hash: string;
  raw: string;
}

/**
 * Validates Telegram initData string using HMAC-SHA256 according to Telegram WebApp security specifications:
 * 1. Parse query string into key-value pairs (excluding 'hash').
 * 2. Sort keys alphabetically and format as "key=value\n".
 * 3. Create secret_key = HMAC_SHA256("WebAppData", bot_token).
 * 4. Calculate HMAC_SHA256(data_check_string, secret_key) and compare hex with provided hash.
 */
export function validateTelegramInitData(
  initData: string,
  botToken: string
): { isValid: boolean; data?: ValidatedTelegramInitData; error?: string } {
  if (!initData) {
    return { isValid: false, error: 'Empty initData' };
  }

  if (!botToken) {
    // If no token is configured in local development, allow graceful dev bypass with warning
    if (process.env.NODE_ENV === 'development') {
      try {
        const urlParams = new URLSearchParams(initData);
        const userJson = urlParams.get('user');
        const user: TelegramUser | undefined = userJson ? JSON.parse(userJson) : undefined;
        return {
          isValid: true,
          data: {
            user,
            auth_date: Number(urlParams.get('auth_date') || 0),
            query_id: urlParams.get('query_id') || undefined,
            hash: urlParams.get('hash') || 'dev_bypass_hash',
            raw: initData,
          },
        };
      } catch (err: any) {
        return { isValid: false, error: 'Failed to parse mock dev initData: ' + err.message };
      }
    }
    return { isValid: false, error: 'TELEGRAM_BOT_TOKEN is not configured on server' };
  }

  try {
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');

    if (!hash) {
      return { isValid: false, error: 'No hash parameter found in initData' };
    }

    // Collect and sort data-check-string items
    const checkStringPairs: string[] = [];
    const parsedData: Record<string, string> = {};

    urlParams.forEach((val, key) => {
      parsedData[key] = val;
      if (key !== 'hash') {
        checkStringPairs.push(`${key}=${val}`);
      }
    });

    checkStringPairs.sort();
    const dataCheckString = checkStringPairs.join('\n');

    // Secret key = HMAC_SHA256("WebAppData", botToken)
    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest();

    // Calculated hash = HMAC_SHA256(dataCheckString, secretKey)
    const calculatedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    // Secure timing-safe comparison
    const hashBuffer = Buffer.from(hash, 'hex');
    const calcBuffer = Buffer.from(calculatedHash, 'hex');

    if (hashBuffer.length !== calcBuffer.length || !crypto.timingSafeEqual(hashBuffer, calcBuffer)) {
      return { isValid: false, error: 'Invalid HMAC signature: initData was modified or forged' };
    }

    // Verify auth_date freshness (within 24 hours to prevent replay attacks)
    const authDate = Number(parsedData['auth_date'] || 0);
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (nowSeconds - authDate > 86400) {
      return { isValid: false, error: 'initData has expired (replay protection)' };
    }

    const user: TelegramUser | undefined = parsedData['user']
      ? JSON.parse(parsedData['user'])
      : undefined;

    return {
      isValid: true,
      data: {
        user,
        auth_date: authDate,
        query_id: parsedData['query_id'],
        hash,
        raw: initData,
      },
    };
  } catch (err: any) {
    return { isValid: false, error: 'Validation exception: ' + err.message };
  }
}

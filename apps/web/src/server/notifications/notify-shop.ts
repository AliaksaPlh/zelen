import { formatShopOrderMessage } from '@/server/notifications/format-shop-message';
import type { StoredOrder } from '@/shared/schemas/order';

const attempts = 3;
const requestTimeoutMs = 2_000;
const tokenPattern = /^\d{5,15}:[A-Za-z0-9_-]{20,}$/;
const chatPattern = /^-?\d{1,20}$|^@[A-Za-z][A-Za-z0-9_]{4,31}$/;
const retryableStatus = new Set([0, 408, 429, 500, 502, 503, 504]);

// Read here, not in shared/config/env.ts: that module is imported by the client.
type TelegramConfig = {
  origin: string;
  token: string;
  chatId: string;
};

class TelegramRequestError extends Error {
  readonly status: number;
  readonly retryAfter: number | undefined;

  constructor(status: number, message: string, retryAfter?: number) {
    super(message);
    this.name = 'TelegramRequestError';
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

// The order is already stored. This retries, then logs. It does not throw.
export async function notifyShop(order: StoredOrder): Promise<void> {
  const config = readTelegramConfig(order.id);
  if (!config) return;

  try {
    await deliver(formatShopOrderMessage(order), config);
    console.info(`Shop notification sent for order ${order.id}`);
  } catch (error) {
    const detail =
      error instanceof TelegramRequestError ? error.message : 'Unknown error';
    console.error(`Shop notification failed for order ${order.id}: ${detail}`);
  }
}

function readTelegramConfig(orderId: string): TelegramConfig | null {
  const token = nonEmpty(process.env.TELEGRAM_BOT_TOKEN);
  const chatId = nonEmpty(process.env.TELEGRAM_CHAT_ID);
  if (!token && !chatId) {
    console.error(
      `Shop notification skipped for order ${orderId}: Telegram is not configured`,
    );
    return null;
  }
  if (
    !token ||
    !chatId ||
    !tokenPattern.test(token) ||
    !chatPattern.test(chatId)
  ) {
    console.error(
      `Shop notification skipped for order ${orderId}: Telegram configuration is invalid`,
    );
    return null;
  }
  return { origin: telegramOrigin(orderId), token, chatId };
}

function telegramOrigin(orderId: string): string {
  const configured = nonEmpty(process.env.TELEGRAM_API_ORIGIN);
  if (!configured) return 'https://api.telegram.org';

  try {
    const url = new URL(configured);
    const loopback =
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      (url.hostname === 'localhost' ||
        url.hostname === '127.0.0.1' ||
        url.hostname === '::1');
    if (loopback) return url.origin;
  } catch {
    // Fall through to the official API.
  }

  console.error(
    `TELEGRAM_API_ORIGIN ignored for order ${orderId}: not a loopback URL`,
  );
  return 'https://api.telegram.org';
}

async function deliver(text: string, config: TelegramConfig): Promise<void> {
  let lastError: TelegramRequestError | null = null;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await postMessage(config, text);
      return;
    } catch (error) {
      lastError =
        error instanceof TelegramRequestError
          ? error
          : new TelegramRequestError(0, 'Unknown error');
      const canRetry =
        retryableStatus.has(lastError.status) && attempt < attempts;
      if (!canRetry) break;
      const retryAfter = lastError.retryAfter;
      const waitMs =
        retryAfter === undefined
          ? 200 * attempt
          : Math.min(retryAfter, 2) * 1000;
      await delay(waitMs);
    }
  }

  throw lastError ?? new TelegramRequestError(0, 'Unknown error');
}

async function postMessage(
  config: TelegramConfig,
  text: string,
): Promise<void> {
  const url = new URL(`/bot${config.token}/sendMessage`, `${config.origin}/`);
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        chat_id: config.chatId,
        text,
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(requestTimeoutMs),
    });
  } catch (error) {
    throw new TelegramRequestError(0, redact(errorText(error), config.token));
  }

  const payload: unknown = await response.json().catch(() => null);
  const body = readTelegramBody(payload);
  if (response.ok && body?.ok) return;

  const description = body?.description?.slice(0, 300) ?? '';
  const detail = description
    ? `Telegram responded ${response.status}: ${description}`
    : `Telegram responded ${response.status}`;
  throw new TelegramRequestError(
    response.status,
    redact(detail, config.token),
    body?.retryAfter,
  );
}

function readTelegramBody(
  payload: unknown,
): { ok: boolean; description?: string; retryAfter?: number } | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const record = payload as {
    ok?: unknown;
    description?: unknown;
    parameters?: unknown;
  };
  if (typeof record.ok !== 'boolean') return null;

  const parameters = record.parameters;
  const retryAfter =
    typeof parameters === 'object' &&
    parameters !== null &&
    'retry_after' in parameters &&
    typeof parameters.retry_after === 'number'
      ? parameters.retry_after
      : undefined;

  return {
    ok: record.ok,
    ...(typeof record.description === 'string'
      ? { description: record.description }
      : {}),
    ...(retryAfter === undefined ? {} : { retryAfter }),
  };
}

function nonEmpty(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

function errorText(error: unknown): string {
  if (!(error instanceof Error)) return 'Network error';
  const cause = error.cause;
  if (
    typeof cause === 'object' &&
    cause !== null &&
    'code' in cause &&
    typeof cause.code === 'string'
  ) {
    return `${error.message} (${cause.code})`;
  }
  return error.message;
}

function redact(value: string, token: string): string {
  return value.replaceAll(token, '[redacted]');
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

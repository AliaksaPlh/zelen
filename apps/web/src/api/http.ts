import { env } from '@/shared/config/env';
import { apiErrorSchema, type ApiErrorBody } from '@/shared/schemas/api-error';
import type { z } from 'zod';

export class ApiError extends Error implements ApiErrorBody {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

export async function apiGet<T>(
  path: string,
  schema: z.ZodType<T>,
): Promise<T> {
  const response = await fetch(new URL(path, env.NEXT_PUBLIC_API_URL));
  return readApi(response, schema);
}

export async function apiPost<T>(
  path: string,
  schema: z.ZodType<T>,
  body: unknown,
): Promise<T> {
  const response = await fetch(new URL(path, env.NEXT_PUBLIC_API_URL), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return readApi(response, schema);
}

async function readApi<T>(
  response: Response,
  schema: z.ZodType<T>,
): Promise<T> {
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const error = apiErrorSchema.safeParse(body);
    if (error.success) {
      throw new ApiError(error.data.message, error.data.code, response.status);
    }
    throw new ApiError('Request failed', 'request_failed', response.status);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError('Invalid response', 'invalid_response', response.status);
  }
  return parsed.data;
}

import { z } from 'zod';

export const apiErrorSchema = z.strictObject({
  message: z.string().min(1),
  code: z.string().min(1),
});

export type ApiErrorBody = z.infer<typeof apiErrorSchema>;

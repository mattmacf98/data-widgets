import { z } from 'zod';

import { methodSchema } from './method-schemas';

export const windowMethodSchema = z.object({
  path: z.string().min(1, 'Path cannot be empty'),
  durationS: z.number().positive('Duration must be greater than 0'),
  method: methodSchema,
});

export type WindowMethod = z.infer<typeof windowMethodSchema>;
export type WindowMethodErrors = z.inferFormattedError<
  typeof windowMethodSchema
>;

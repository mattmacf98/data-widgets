import { z } from 'zod';

import { methodSchema } from './method-schemas';

export const aggregationMethodSchema = z.object({
  method: methodSchema,
});

export type AggregationMethod = z.infer<typeof aggregationMethodSchema>;
export type AggregationMethodErrors = z.inferFormattedError<
  typeof aggregationMethodSchema
>;

import { z } from 'zod';

import type { StatNode as ApiStatNode } from '$lib/api/dashboard';

import { aggregationMethodSchema } from '$lib/api/aggregation-method-schema';
import { windowMethodSchema } from '$lib/api/window-method-schema';

export const statNodeSchema = z.object({
  resourceName: z.string().trim().min(1, 'Resource name cannot be empty'),
  refetchIntervalS: z.number().positive('Refetch rate must be greater than 0'),
  title: z.string(),
  units: z.string(),
  captureMethod: z.string().trim().min(1, 'Capture method cannot be empty'),
  aggregation: aggregationMethodSchema.optional(),
  window: windowMethodSchema.optional(),
});

export type StatNode = z.infer<typeof statNodeSchema>;
export type StatNodeErrors = z.inferFormattedError<typeof statNodeSchema>;

// Ensure that the API type is compatible with the schema
({}) as ApiStatNode satisfies StatNode;
({}) as StatNode satisfies ApiStatNode;

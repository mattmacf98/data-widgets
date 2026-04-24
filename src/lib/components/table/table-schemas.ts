import { z } from 'zod';

import type { StatNode as ApiTableNode } from '$lib/api/dashboard';

import { aggregationMethodSchema } from '$lib/api/aggregation-method-schema';
import { customQuerySchema } from '$lib/api/custom-query-schemas';
import { windowMethodSchema } from '$lib/api/window-method-schema';

const tableNodeColumnSchema = z.object({
  heading: z.string().trim().min(1, 'Heading cannot be empty').optional(),
  units: z.string().trim(),
  window: windowMethodSchema.optional(),
  aggregation: aggregationMethodSchema.optional(),
});

const tableDisplayMethodSchema = z.discriminatedUnion('oneofKind', [
  z.object({
    oneofKind: z.literal('customQuery'),
    customQuery: customQuerySchema,
  }),
  z.object({
    oneofKind: z.literal('columns'),
    columns: z.object({ columns: z.array(tableNodeColumnSchema) }),
  }),
  z.object({ oneofKind: z.undefined() }),
]);

export const tableNodeSchema = z.object({
  captureMethod: z.string().trim().min(1, 'Capture method cannot be empty'),
  title: z.string().trim(),
  refetchIntervalS: z.number().positive('Refetch rate must be greater than 0'),
  resourceName: z.string().trim().min(1, 'Resource name cannot be empty'),
  displayMethod: tableDisplayMethodSchema,
});

export type TableNode = z.infer<typeof tableNodeSchema>;
export type TableNodeErrors = z.inferFormattedError<typeof tableNodeSchema>;

// Ensure that the API type is compatible with the schema
({}) as ApiTableNode satisfies TableNode;
({}) as TableNode satisfies ApiTableNode;

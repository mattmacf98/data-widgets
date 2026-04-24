import { z } from 'zod';

import { CustomQueryStage } from './custom-query-stage';

export type CustomQueryMethod = z.infer<typeof customQuerySchema>;
export type CustomQueryErrors = z.inferFormattedError<typeof customQuerySchema>;
export type CustomQueryParams = z.infer<typeof customQueryParamsSchema>;

export const customQuerySchema = z.object({
  stages: z.array(CustomQueryStage),
});

export const customQueryParamsSchema = z.object({
  method: z.object({
    oneofKind: z.literal('customQuery'),
    customQuery: customQuerySchema,
  }),
});

import { z } from 'zod';

import { CustomQueryStage } from './custom-query-stage';
import type {
  MethodAvg,
  MethodCount,
  MethodMax,
  MethodMin,
  MethodNone,
  MethodSum,
} from './dashboard';

export type Method = z.infer<typeof methodSchema>;
export type MethodErrors = z.inferFormattedError<typeof methodSchema>;
export type MethodType = Exclude<Method['oneofKind'], undefined>;

export type CustomQueryMethod = z.infer<typeof customQuerySchema>;
export type CustomQueryErrors = z.inferFormattedError<typeof customQuerySchema>;

export const customQuerySchema = z.object({
  stages: z.array(CustomQueryStage),
});

const emptyMethodSchema = <T>() =>
  z.custom<T>((value) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return false;
    }
    return Object.keys(value).length === 0;
  });

export const methodSchema = z.discriminatedUnion('oneofKind', [
  z.object({ oneofKind: z.literal('none'), none: emptyMethodSchema<MethodNone>() }),
  z.object({
    oneofKind: z.literal('count'),
    count: emptyMethodSchema<MethodCount>(),
  }),
  z.object({
    oneofKind: z.literal('average'),
    average: emptyMethodSchema<MethodAvg>(),
  }),
  z.object({ oneofKind: z.literal('min'), min: emptyMethodSchema<MethodMin>() }),
  z.object({ oneofKind: z.literal('max'), max: emptyMethodSchema<MethodMax>() }),
  z.object({ oneofKind: z.literal('sum'), sum: emptyMethodSchema<MethodSum>() }),
  z.object({
    oneofKind: z.literal('customQuery'),
    customQuery: customQuerySchema,
  }),
  z.object({ oneofKind: z.undefined() }),
]);

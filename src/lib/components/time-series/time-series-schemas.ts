import { z } from 'zod';

import type { TimeSeriesNode as ApiTimeSeriesNode } from '$lib/api/dashboard';

import { aggregationMethodSchema } from '$lib/api/aggregation-method-schema';
import { windowMethodSchema } from '$lib/api/window-method-schema';

export const timeSeriesLineSchema = z.object({
  title: z.string().trim().min(1, 'Title cannot be empty'),
  units: z.string(),
  resourceName: z.string().trim().min(1, 'Resource name cannot be empty'),
  captureMethod: z.string().trim().min(1, 'Capture method cannot be empty'),
  window: windowMethodSchema.optional(),
  aggregation: aggregationMethodSchema.optional(),
});

export const timeSeriesNodeSchema = z
  .object({
    title: z.string().trim(),
    yAxisMin: z.number().optional(),
    yAxisMax: z.number().optional(),
    refetchIntervalS: z
      .number()
      .positive('Refetch rate must be greater than 0'),
    lines: z
      .array(timeSeriesLineSchema)
      .min(1, 'At least one line is required'),
  })
  .refine(
    (data) => {
      const titles = data.lines.map((line) => line.title.trim());
      const uniqueTitles = new Set(titles);
      return titles.length === uniqueTitles.size;
    },
    {
      message: 'Line titles must be unique',
      path: ['lines'],
    }
  );

export type TimeSeriesNode = z.infer<typeof timeSeriesNodeSchema>;
export type TimeSeriesLine = z.infer<typeof timeSeriesLineSchema>;

export type TimeSeriesNodeErrors = z.inferFormattedError<
  typeof timeSeriesNodeSchema
>;
export type TimeSeriesLineErrors = z.inferFormattedError<
  typeof timeSeriesLineSchema
>;

// Ensure that the API type is compatible with the schema
({}) as ApiTimeSeriesNode satisfies TimeSeriesNode;
({}) as TimeSeriesNode satisfies ApiTimeSeriesNode;

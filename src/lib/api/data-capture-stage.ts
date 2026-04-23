import type { PipelineStage } from 'mongoose';
import { z } from 'zod';

export type DataCaptureParams = z.infer<typeof dataCaptureParamsSchema>;

export const dataCaptureParamsSchema = z.object({
  resourceName: z.string().optional(),
  captureMethod: z.string().optional(),
});

// This throws on errors.
export const dataCaptureStage = ({
  resourceName,
  captureMethod,
}: DataCaptureParams): PipelineStage.Match => {
  if (!resourceName) {
    throw new Error('You must specify a resource name');
  }

  if (!captureMethod) {
    throw new Error('You must specify a capture method');
  }

  return {
    $match: {
      component_name: resourceName,
      method_name: captureMethod,
    },
  };
};

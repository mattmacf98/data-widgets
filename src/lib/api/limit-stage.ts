import type { PipelineStage } from 'mongoose';

export const limitStage = (limit: number): PipelineStage.Limit => {
  return { $limit: limit };
};

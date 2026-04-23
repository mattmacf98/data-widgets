import type { PipelineStage } from 'mongoose';

import type { AggregationMethod } from './aggregation-method-schema';
import {
  groupReadingsForAggregation,
  groupReadingsForWindow,
} from './group-readings-for-method';
import type { WindowMethod } from './window-method-schema';

export const methodStages = (
  windowMethod: WindowMethod,
  aggregationMethod: AggregationMethod
): PipelineStage[] => {
  const pipeline: PipelineStage[] = [
    ...groupReadingsForWindow(windowMethod),
    ...groupReadingsForAggregation(aggregationMethod),
  ];

  return pipeline;
};

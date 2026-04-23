
import { bsonFromPipeline } from '$lib/api/data';

import type { AggregationMethod } from './aggregation-method-schema';
import { methodStages } from './build-query-for-method';
import { type DataCaptureParams, dataCaptureStage } from './data-capture-stage';
import { type FilterMatchParams, filterMatchStage } from './filter-match-stage';
import { limitStage } from './limit-stage';
import type { WindowMethod } from './window-method-schema';

export interface FilteredDataQueryParams {
  organizationID: string | undefined;
  filterMatchParams: FilterMatchParams;
  dataCaptureParams: DataCaptureParams;
  windowMethod: WindowMethod;
  aggregationMethod: AggregationMethod;
  refetchInterval: number;
}

/**
 * Builds a query to explore & describe the data that has been captured.
 * This is used to improve the timeseries edit form & reduce UX friction.
 *
 * (this throws)
 */
export const buildFilteredDataMql = (
  filterMatchParams: FilterMatchParams,
  dataCaptureParams: DataCaptureParams,
  windowMethod: WindowMethod,
  aggregationMethod: AggregationMethod
) => {
  const pipeline = [
    filterMatchStage(filterMatchParams),
    dataCaptureStage(dataCaptureParams),
    ...methodStages(windowMethod, aggregationMethod),
    // safety limit
    limitStage(10_000),
  ];

  return bsonFromPipeline(pipeline);
};

import { type Readable, get } from 'svelte/store';
import { derived } from 'svelte/store';
import { createQuery } from '@tanstack/svelte-query';
import type { JsonObject } from 'type-fest';

import { bsonFromPipeline } from '$lib/api/data';
import { queryOptions as createQueryOptions } from '@tanstack/svelte-query';
import { getSDKClient } from '$lib/api/sdk-client';
import { assertExists } from '$lib/assert';

import type { AggregationMethod } from './aggregation-method-schema';
import { methodStages } from './build-query-for-method';
import { type DataCaptureParams, dataCaptureStage } from './data-capture-stage';
import { type FilterMatchParams, filterMatchStage } from './filter-match-stage';
import { limitStage } from './limit-stage';
import { dashboardKeys } from './query-keys';
import type { WindowMethod } from './window-method-schema';
import type { Credentials } from '@viamrobotics/sdk';

export interface FilteredDataQueryParams {
  organizationID: string | undefined;
  filterMatchParams: FilterMatchParams;
  dataCaptureParams: DataCaptureParams;
  windowMethod: WindowMethod;
  aggregationMethod: AggregationMethod;
  refetchInterval: number;
}

export const createFilteredDataQuery = (
  params: Readable<FilteredDataQueryParams>,
  credentials: Credentials
) => {

  const queryOptions = derived([params], ([$params]) =>
    createQueryOptions({
      queryKey: dashboardKeys.filteredData(
        $params.organizationID ?? '',
        $params.filterMatchParams,
        $params.dataCaptureParams,
        $params.windowMethod,
        $params.aggregationMethod,
        $params.refetchInterval
      ),
      enabled:
        $params.organizationID !== undefined &&
        $params.dataCaptureParams.resourceName !== undefined &&
        $params.dataCaptureParams.captureMethod !== undefined &&
        $params.refetchInterval > 0,
      refetchInterval: $params.refetchInterval,
      queryFn: async () => {
        assertExists($params.organizationID, 'organization ID was undefined');
        assertExists(
          $params.dataCaptureParams.resourceName,
          'resource name was undefined'
        );
        assertExists(
          $params.dataCaptureParams.captureMethod,
          'method name was undefined'
        );

        const mql = buildQuery(
          $params.filterMatchParams,
          $params.dataCaptureParams,
          $params.windowMethod,
          $params.aggregationMethod
        );
        const client = await getSDKClient(credentials);
        const data = await client.dataClient.tabularDataByMQL(
          $params.organizationID,
          mql,
          $params.filterMatchParams.useHotDataStore
        );

        return data as JsonObject[];
      },
    })
  );
  return createQuery(() => get(queryOptions));
};

/**
 * Builds a query to explore & describe the data that has been captured.
 * This is used to improve the timeseries edit form & reduce UX friction.
 *
 * (this throws)
 */
const buildQuery = (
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

export enum FilteredDataType {
  STRING = 'string',
  NUMBER = 'number',
  NUMERIC_STRING = 'numeric-string',
  BOOLEAN = 'boolean',
  ARRAY = 'array',
  OBJECT = 'object',
  UNKNOWN = 'unknown',
}

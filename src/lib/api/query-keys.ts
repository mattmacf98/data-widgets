import type {
  WindowMethod,
} from '$lib/api/dashboard';

import type { AggregationMethod } from './aggregation-method-schema';
import type { CustomQueryParams } from './custom-query-schemas';
import type { DataCaptureParams } from './data-capture-stage';
import type { FilterMatchParams } from './filter-match-stage';
import type { TimeframeFilter } from './filter-options';

const base = ['dashboard'] as const;

export const dashboardKeys = {
  listDashboards: (orgId: string) =>
    [...base, 'list-dashboards', orgId] as const,
  sampleCustomQueryStageResult: (
    organizationId: string | undefined,
    dataCaptureParams: DataCaptureParams,
    customQueryParams: CustomQueryParams,
    useHotDataStore: boolean
  ) =>
    [
      ...base,
      'sample-custom-query-stage-result',
      organizationId,
      dataCaptureParams,
      customQueryParams,
      useHotDataStore,
    ] as const,
  discoverDataStructure: (
    organizationID: string,
    locationIDs: string[],
    machineIDs: string[],
    fragmentDerivedMachineIDs: string[],
    timeFilter: TimeframeFilter,
    useHotDataStore: boolean
  ) => [
    ...base,
    'discover-data-structure',
    organizationID,
    {
      locationIDs,
      machineIDs,
      fragmentDerivedMachineIDs,
      timeFilter,
      useHotDataStore,
    },
  ],
  filteredData: (
    organizationID: string,
    filterMatchParams: FilterMatchParams,
    dataCaptureParams: DataCaptureParams,
    windowMethod: WindowMethod,
    aggregationMethod: AggregationMethod,
    refetchInterval: number
  ) =>
    [
      ...base,
      'filtered-data',
      organizationID,
      filterMatchParams,
      dataCaptureParams,
      windowMethod,
      aggregationMethod,
      refetchInterval,
    ] as const,
  dashboard: (id: string) => [...base, 'dashboard', id],
};

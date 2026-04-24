<script lang="ts">
import type { FilterMatchParams } from '$lib/api/filter-match-stage';
import {
  buildFilteredDataMql,
  type FilteredDataQueryParams,
} from '$lib/api/filtered-data';
import { createDataQuery } from '@viamrobotics/svelte-sdk';
import type { DataClient } from '@viamrobotics/sdk';

import type { TableNode } from './table-schemas';
import TableResults from './table-results.svelte';

type DataType = Record<string, unknown>;

interface Props {
  node: TableNode;
  filterMatchParams: FilterMatchParams;
  organizationID: string;
}

const { node, filterMatchParams, organizationID }: Props = $props();

const filteredDataParams = $derived<FilteredDataQueryParams>({
  organizationID,
  filterMatchParams,
  refetchInterval: node.refetchIntervalS * 1000,
  dataCaptureParams: {
    resourceName: node.resourceName,
    captureMethod: node.captureMethod,
  },
  windowMethod:
    node.displayMethod.oneofKind === 'customQuery'
      ? {
          path: '',
          durationS: 0,
          method: {
            oneofKind: 'customQuery',
            customQuery: node.displayMethod.customQuery,
          },
        }
      : { path: '', durationS: 0, method: { oneofKind: undefined } },
  aggregationMethod: { method: { oneofKind: undefined } },
});
const dataQuery = createDataQuery(
  'tabularDataByMQL',
  (): Parameters<DataClient['tabularDataByMQL']> => [
    organizationID,
    buildFilteredDataMql(
      filteredDataParams.filterMatchParams,
      filteredDataParams.dataCaptureParams,
      filteredDataParams.windowMethod,
      filteredDataParams.aggregationMethod
    ),
    filteredDataParams.filterMatchParams.useHotDataStore,
  ],
  () => ({
    enabled: filteredDataParams.organizationID !== undefined,
  })
);

const data = $derived(dataQuery.data);
$inspect(data, 'data');
</script>

<div class="flex h-full w-full flex-1 items-center justify-center">
  {#if dataQuery.isFetching}
    <div class="h-full w-full">
      <div class="flex h-full w-full items-center justify-center">
        <div class="h-10 w-10 animate-spin rounded-full border-b-2 border-t-2 border-gray-900"></div>
      </div>
    </div>
  {:else if dataQuery.isError}
    <div class="text-center">
      <p class="font-mono text-xs text-danger-dark">
        Query failed: {dataQuery.error?.message.replace(
          /, correlationID = [0-9a-f]+$/u,
          ''
        )}
      </p>
    </div>
  {:else if data}
    <TableResults results={data as DataType[]} />
  {:else}
    <div class="text-center">
      <p class="text-muted font-mono text-xs">
        No data available for this query.
      </p>
    </div>
  {/if}
</div>

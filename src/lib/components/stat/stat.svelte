<script lang="ts">
import type { JsonObject } from 'type-fest';

import type { StatNode } from '$lib/api/dashboard';

import type { FilterMatchParams } from '$lib/api/filter-match-stage';
import {
  buildFilteredDataMql,
  type FilteredDataQueryParams,
} from '$lib/api/filtered-data';

import ArrayValue from './array-value.svelte';
import BooleanValue from './boolean-value.svelte';
import NumberValue from './number-value.svelte';
import ObjectValue from './object-value.svelte';
import { extractValueFromData } from './stat';
import StringValue from './string-value.svelte';
import { createDataQuery } from '@viamrobotics/svelte-sdk';
import type { DataClient } from '@viamrobotics/sdk';

interface Props {
  node: StatNode;
  filterMatchParams: FilterMatchParams;
}

const { node, filterMatchParams }: Props = $props();

const currentOrgId = "04307f0a-27c7-4b60-acba-99de6528ec6f"

const filteredDataParams = $derived<FilteredDataQueryParams>({
  organizationID: currentOrgId,
  filterMatchParams,
  dataCaptureParams: {
    resourceName: node.resourceName,
    captureMethod: node.captureMethod,
  },
  windowMethod: node.window ?? {
    path: '',
    method: { oneofKind: 'none', none: {} },
    durationS: 0,
  },
  aggregationMethod: node.aggregation ?? {
    method: { oneofKind: 'average', average: {} },
  },
  refetchInterval: node.refetchIntervalS * 1000,
});

const dataQuery = createDataQuery(
  'tabularDataByMQL',
  (): Parameters<DataClient['tabularDataByMQL']> => [
    currentOrgId,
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
const data = $derived(dataQuery.data?.[0]);
const result = $derived(data ? extractValueFromData(data as JsonObject) : undefined);
const { value: valueResult, error } = $derived(
  result ?? { value: undefined, error: undefined }
);
</script>

<div class="flex flex-col gap-2 overflow-y-auto p-4">
  <div class="flex items-end gap-1.5">
    {#if node.title}
      <div class="text-base text-subtle-1">
        {node.title}
      </div>
    {/if}
    {#if node.units}
      <span class="text-sm text-subtle-2">
        ({node.units})
      </span>
    {/if}
  </div>
  {#if valueResult !== undefined}
    {@const jsonRes = valueResult as JsonObject}

    {#if typeof jsonRes.value === 'boolean'}
      <BooleanValue value={jsonRes.value} />
    {:else if typeof jsonRes.value === 'string'}
      <StringValue value={jsonRes.value} />
    {:else if typeof jsonRes.value === 'number'}
      <NumberValue
        value={jsonRes.value}
        units={node.units}
      />
    {:else if typeof jsonRes.value === 'object'}
      {#if Array.isArray(jsonRes.value)}
        <ArrayValue value={jsonRes.value} />
      {:else if jsonRes.value !== null}
        <ObjectValue value={jsonRes.value as JsonObject} />
      {/if}
    {:else if error}
      <div class="text-danger-dark">
        {error}
      </div>
    {/if}

    {#if jsonRes.time}
      {@const timeDate = new Date(jsonRes.time as string)}
      {@const isOld = Date.now() - timeDate.getTime() > 60_000}

      {#if isOld}
        <div class="text-sm text-subtle-1">
          Last updated: {timeDate.toLocaleString()}
        </div>
      {/if}
    {/if}
  {/if}
  {#if error}
    <div class="text-danger-dark">
      Error: {error}
    </div>
  {/if}
</div>

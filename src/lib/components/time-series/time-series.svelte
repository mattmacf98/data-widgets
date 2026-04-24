<script lang="ts">
import { onMount } from 'svelte';
import { timeFormat } from 'd3-time-format';

import {
  Icon,
  IconButton,
  Tooltip,
} from '@viamrobotics/prime-core';
import { parseDateValueString } from '$lib/api/date-value-string';
import { parseRelativeTime } from '$lib/api/parse-relative-time';
import { buildFilteredDataMql, type FilteredDataQueryParams } from '$lib/api/filtered-data';

import type { FilterMatchParams } from '$lib/api/filter-match-stage';
import Legend from '$lib/components/graph/time-series/legend.svelte';
import type { TimeseriesDomain } from '$lib/components/graph/time-series/time-series';
import TimeSeries from '$lib/components/graph/time-series/time-series.svelte';

import type { TimeSeriesLine, TimeSeriesNode } from './time-series-schemas';
import { createDataQuery } from '@viamrobotics/svelte-sdk';
import type { DataClient } from '@viamrobotics/sdk';
import { extractReadingsFromResult } from './timeseries-monitor';

interface Props {
  node: TimeSeriesNode;
  filterMatchParams: FilterMatchParams;
  organizationID: string;
}

interface LineItem {
  label: string;
  data: [number, number][];
  loading: boolean;
  hidden: boolean;
  line: TimeSeriesLine;
}

const { node, filterMatchParams, organizationID }: Props = $props();

let domain = $state<TimeseriesDomain>();
let lineItemData = $state<LineItem[]>([]);
let lineItemDataIntialLoaded = $state(false);
let pauseUpdates = $state(false);

export interface GetTimeSeriesQueryParams {
  organizationId: string | undefined;
  filterMatchParams: FilterMatchParams;
  node: TimeSeriesNode;
  pauseUpdates: boolean;
}

export interface ReadingsExtractionResult {
  data: {
    time: number;
    value: number;
  }[];
  didOmitNaNReadings: boolean;
  didOmitInfiniteReadings: boolean;
  didOmitMissingIDReadings: boolean;
  dataByID?: Record<
    string,
    {
      time: number;
      value: number;
    }[]
  >;
}

export const emptyReadingsExtractionResult: ReadingsExtractionResult = {
  data: [],
  didOmitNaNReadings: false,
  didOmitInfiniteReadings: false,
  didOmitMissingIDReadings: false,
  dataByID: undefined,
};

const filteredDataParams = $derived<FilteredDataQueryParams>({
  organizationID,
  filterMatchParams,
  dataCaptureParams: {
    resourceName: node.lines[0]?.resourceName,
    captureMethod: node.lines[0]?.captureMethod,
  },
  windowMethod: node.lines[0]?.window ?? {
    path: '',
    method: { oneofKind: 'none', none: {} },
    durationS: 0,
  },
  aggregationMethod: node.lines[0]?.aggregation ?? {
    method: { oneofKind: 'average', average: {} },
  },
  refetchInterval: node.refetchIntervalS * 1000,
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

const timeSeriesExtractionResult = $derived(
  extractReadingsFromResult(dataQuery.data, node.lines[0])
);

const didOmitNaNReadings = $derived(
  timeSeriesExtractionResult.didOmitNaNReadings
);

const didOmitInfiniteReadings = $derived(
  timeSeriesExtractionResult.didOmitInfiniteReadings
);

$effect(() => {
  const result: LineItem[] = [];
  for (let i = 0; i < node.lines.length; i += 1) {
    const line = node.lines[i];
    if (line === undefined) {
      continue;
    }
    const loading = dataQuery.isFetching ?? false;
    if (!loading) {
      if (line.aggregation?.method.oneofKind === 'none') {
        const dataByID = timeSeriesExtractionResult?.dataByID;
        if (dataByID === undefined) {
          continue;
        }
        for (const [id, data] of Object.entries(dataByID)) {
          const lineIndex = result.length;
          const updatedTitle = line.title + '-' + id;
          result.push({
            label: updatedTitle,
            data: data.map<[number, number]>(
              ({ time, value }: { time: number; value: number }) => [
                Number(time),
                value,
              ]
            ),
            loading: false,
            hidden: hiddenLineIndices.includes(lineIndex),
            line: { ...line, title: updatedTitle },
          });
        }
      } else {
        const data = timeSeriesExtractionResult.data;
        const lineIndex = result.length;
        result.push({
          label: line.title,
           data: data.map<[number, number]>(
              ({ time, value }: { time: number; value: number }) => [
                Number(time),
                value,
              ]
            ),
          loading,
          hidden: hiddenLineIndices.includes(lineIndex),
          line,
        });
      }
    } else if (!lineItemDataIntialLoaded) {
      const lineIndex = result.length;
      const objectData = dataQuery.data?.[i];
      if (objectData === undefined || !('data' in objectData) || objectData.data === undefined) {
        continue;
      }
      const data = objectData.data as { time: number; value: number }[];
      result.push({
        label: line.title,
        data: data.map(({ time, value }) => [Number(time), value]),
        loading,
        hidden: hiddenLineIndices.includes(lineIndex),
        line,
      });
    }
  }

  if (result.length > 0) {
    lineItemDataIntialLoaded = true;
    lineItemData = result;
  }
});

$inspect(lineItemData, 'lineItemData');

const queryErrors = $derived(dataQuery.error ? [dataQuery.error] : []);

const parseTimeValue = (timeString: string): Date | undefined => {
  const absoluteTime = parseDateValueString(timeString);
  if (absoluteTime.success) {
    return absoluteTime.date.toDate('UTC');
  }
  return parseRelativeTime(timeString)?.toDate();
};

const filterStartTime = $derived(
  parseTimeValue(filterMatchParams.timeframe.start)?.getTime() ?? 0
);
const filterEndTime = $derived(
  parseTimeValue(filterMatchParams.timeframe.end)?.getTime() ?? 0
);

// Update the domain whenever new data comes in
$effect.pre(() => {
  domain = {
    x: [filterStartTime, filterEndTime],
    y: [node.yAxisMin, node.yAxisMax],
  };
});

const mostRecentlyUpdatedQueryTimestamp = $derived(
  new Date(
    Math.max(dataQuery.dataUpdatedAt || Date.now())
  )
);

let secondsSinceLastUpdate = $state(0);
let isManuallyRefreshing = $state(false);

onMount(() => {
  const interval = setInterval(() => {
    const trueSeconds = Math.floor(
      (Date.now() - mostRecentlyUpdatedQueryTimestamp.getTime()) / 1000
    );
    // do updates in 0->5->10->20->30... second increments to avoid distracting from the graph
    secondsSinceLastUpdate =
      trueSeconds < 10
        ? Math.floor(trueSeconds / 5) * 5
        : Math.floor(trueSeconds / 10) * 10;
  }, 1000);

  return () => clearInterval(interval);
});

// These casts are necessary due to number / date non-overlap
const timeFormatLong = timeFormat('%b %d, %-I:%M:%S %p') as (
  x: unknown
) => string;

const formatTooltipValue = (value: unknown) => {
  const formattedValue = Number.parseFloat(value as string).toFixed(2);
  return `${formattedValue} ${node.lines[0]?.units ?? ''}`;
};

// Add state for dismissed warnings
const dismissedWarnings = $state({
  nanReadings: false,
  infiniteReadings: false,
});

let hiddenLineIndices = $state<number[]>([]);
const timeseriesData = $derived.by(() => {
  const data = [];
  for (const lineItem of lineItemData) {
    if (lineItem.hidden) {
      data.push([]);
    } else {
      data.push(lineItem.data);
    }
  }
  return data;
});

const toggleLineVisibility = (index: number) => {
  hiddenLineIndices = hiddenLineIndices.includes(index)
    ? hiddenLineIndices.filter((i) => i !== index)
    : [...hiddenLineIndices, index];
};
</script>

<div class="flex h-full flex-col overflow-auto p-4">
  {#if lineItemData.length > 0}
    {#if node.title}
      <h3 class="pb-2">{node.title}</h3>
    {/if}
    {#if didOmitNaNReadings && !dismissedWarnings.nanReadings}
      <span class="inline-flex w-full items-center justify-between gap-2">
        <span class="inline-flex gap-2">
          <Icon
            name="alert"
            cx="text-warning-bright"
          />
          <span class="text-xs text-subtle-1">
            Non-numeric sensor values have been dropped from this graph
          </span>
        </span>
        <IconButton
          icon="close"
          label="Dismiss warning"
          on:click={() => (dismissedWarnings.nanReadings = true)}
        />
      </span>
    {/if}
    {#if didOmitInfiniteReadings && !dismissedWarnings.infiniteReadings}
      <span class="inline-flex w-full items-center justify-between gap-2">
        <span class="inline-flex gap-2">
          <Icon
            name="alert"
            cx="text-warning-bright"
          />
          <span class="text-xs text-subtle-1">
            Non-finite sensor values have been dropped from this graph
          </span>
        </span>

        <IconButton
          icon="close"
          label="Dismiss warning"
          on:click={() => (dismissedWarnings.infiniteReadings = true)}
        />
      </span>
    {/if}

    <TimeSeries
      data={timeseriesData}
      {domain}
      tooltipFormat={{
        x: timeFormatLong,
        y: formatTooltipValue,
      }}
      lines={lineItemData.map((item) => item.line)}
      class="max-h-[80%] min-h-[100px] min-w-[100px] flex-1"
    />
    <div class="flex flex-wrap justify-between">
      <Legend
        lines={lineItemData.map((item) => ({
          label: item.label,
          loading: item.loading,
          hidden: item.hidden,
        }))}
        onClickLine={toggleLineVisibility}
      />
      <div class="flex items-center gap-2 text-xs text-subtle-1">
        <span>Last updated {secondsSinceLastUpdate} seconds ago</span>
        <Tooltip let:tooltipID>
          <p slot="description">Fetch new data</p>
          <IconButton
            aria-describedby={tooltipID}
            icon="refresh"
            label="Refresh"
            progress={isManuallyRefreshing ? 'indeterminate' : undefined}
            on:click={async () => {
              isManuallyRefreshing = true;
              await dataQuery.refetch();
              isManuallyRefreshing = false;
              pauseUpdates = false;
            }}
          />
        </Tooltip>
        {#if !pauseUpdates}
          <Tooltip let:tooltipID>
            <p slot="description">Pause widget updates</p>
            <IconButton
              aria-describedby={tooltipID}
              icon="pause"
              label="Pause widget updates"
              on:click={() => (pauseUpdates = true)}
            />
          </Tooltip>
        {:else}
          <Tooltip let:tooltipID>
            <p slot="description">Resume widget updates</p>
            <IconButton
              aria-describedby={tooltipID}
              icon="play-circle-outline"
              label="Resume widget updates"
              on:click={() => (pauseUpdates = false)}
            />
          </Tooltip>
        {/if}
      </div>
    </div>
  {/if}
  {#each queryErrors as error (error)}
    <span class="text-danger-dark">Error: {error.message}</span>
  {/each}
</div>

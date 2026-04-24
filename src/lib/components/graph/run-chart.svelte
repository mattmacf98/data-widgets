<script lang="ts">
import type { ClassValue } from 'svelte/elements';
import { bisectCenter } from 'd3-array';
import { scaleLinear, scaleTime } from 'd3-scale';
import { pointer } from 'd3-selection';
import { line } from 'd3-shape';

import { getGraphInfo } from './canvas-math';
import {
  type DataQuantityAndTime,
  getTimeDomain,
  getValuesDomain,
  sortData,
} from './data';
import GraphHorizontalLines from './graph-horizontal-lines.svelte';
import HourXAxis from './hour-x-axis.svelte';
import YAxis from './y-axis.svelte';

export let data: DataQuantityAndTime[];
export let unit: string;
let extraClasses: ClassValue = '';
export { extraClasses as cx };

let width: number | undefined;
let height: number | undefined;

const yAxisWidth = 24;
const unitsSectionHeight = 24;
$: graphInfo = getGraphInfo({
  canvasWidth: width ?? 0,
  canvasHeight: height ?? 0,
  xAxisHeight: 40,
  yAxisWidth,
  yAxisMargin: 8,
  unitsSectionHeight,
});

$: sortedData = sortData(data);
$: xTimeData = sortedData.map((coord: DataQuantityAndTime) => coord.time);
$: xTimeScale = scaleTime()
  .domain(getTimeDomain(xTimeData))
  .range([0, graphInfo.width]);

$: yValuesData = sortedData.map(
  (coord: DataQuantityAndTime) => coord.dataQuantityGB
);
// Domain is reversed because y-coordinates on an SVG go from top to bottom
$: yValuesScale = scaleLinear()
  .domain(
    getValuesDomain(yValuesData, {
      startAtZero: true,
      minRange: 1,
    }).toReversed()
  )
  .range([0, graphInfo.height]);

$: graphLine = line<DataQuantityAndTime>()
  .x((coord: DataQuantityAndTime) => xTimeScale(coord.time))
  .y((coord: DataQuantityAndTime) => yValuesScale(coord.dataQuantityGB));

let tooltipPos = { x: 0, y: 0 };
let tooltipText:
  | {
      day: string;
      time: string;
      value: string;
    }
  | undefined = undefined;
let tooltipDisplay: 'none' | null = 'none';

const dayFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: 'numeric',
});

const updateTooltip = (coord: DataQuantityAndTime | undefined) => {
  if (coord !== undefined) {
    tooltipDisplay = null;
    tooltipPos = {
      x: xTimeScale(coord.time) + graphInfo.origin.x,
      y: yValuesScale(coord.dataQuantityGB) + graphInfo.origin.y,
    };
    tooltipText = {
      day: dayFormatter.format(coord.time),
      time: timeFormatter.format(coord.time),
      value: `${coord.dataQuantityGB} ${unit}`,
    };
  }
};

const pointerMoved = (event: PointerEvent) => {
  const point = pointer(event);
  const dataIndex = bisectCenter(
    xTimeData,
    xTimeScale.invert(point[0] - graphInfo.origin.x)
  );

  updateTooltip(sortedData[dataIndex]);
};

const pointerLeft = () => {
  tooltipDisplay = 'none';
};
</script>

<div
  class={['w-full', extraClasses]}
  bind:clientWidth={width}
  bind:clientHeight={height}
>
  {#if width && height}
    <svg
      {width}
      {height}
      overflow="visible"
      on:pointerenter={pointerMoved}
      on:pointermove={pointerMoved}
      on:pointerleave={pointerLeft}
    >
      <HourXAxis
        scale={xTimeScale}
        origin={{
          x: graphInfo.origin.x,
          y: graphInfo.height + unitsSectionHeight,
        }}
      />

      <YAxis
        scale={yValuesScale}
        {unit}
        origin={{ x: 0, y: 0 }}
        width={yAxisWidth}
        {unitsSectionHeight}
      />

      <GraphHorizontalLines
        scale={yValuesScale}
        origin={graphInfo.origin}
        width={graphInfo.width}
      />

      <!-- line -->
      <g transform={`translate(${graphInfo.origin.x}, ${graphInfo.origin.y})`}>
        <path
          d={graphLine(data)}
          class="fill-none stroke-gray-8 stroke-2"
        >
        </path></g
      >

      <!-- tooltip -->
      <!-- TODO: experiment with using floating UI to render tooltip outside of SVG -->
      <g
        display={tooltipDisplay}
        transform={`translate(${tooltipPos.x - 50}, ${tooltipPos.y})`}
      >
        <polygon
          points="0,8 8,0 16,8"
          transform="translate(42, 0)"
          class="fill-[#2E2E2E]"
        />
        <foreignObject
          y={7}
          width={108}
          height={70}
        >
          <div class="bg-[#2E2E2E] px-4 py-2 text-xs text-white">
            {tooltipText?.day}
            <p>{tooltipText?.time}</p>
            <p class="font-semibold">{tooltipText?.value}</p>
          </div>
        </foreignObject>
      </g>
    </svg>
  {/if}
</div>

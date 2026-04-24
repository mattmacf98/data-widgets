<script lang="ts">
import { onMount } from 'svelte';
import { extent, leastIndex } from 'd3-array';
import { type NumberValue, scaleLinear, scaleTime } from 'd3-scale';
import { twMerge } from 'tailwind-merge';

import { uniqueId } from '@viamrobotics/prime-core';
import { theme } from '@viamrobotics/prime-core/theme';
import type { TimeSeriesLine as DashboardTimeSeriesLine } from '$lib/api/dashboard';

import { getColor } from './colors';
import Line from './line.svelte';
import { defaultMargin, defaultSize, type Margin, type Size } from './size';
import type { TimeseriesDomain } from './time-series';
import Tooltip from './tooltip.svelte';
import XAxis from './x-axis.svelte';
import YAxis from './y-axis.svelte';

type TimeSeriesLine = DashboardTimeSeriesLine;

interface Props {
  size?: Size;
  margin?: Margin;
  /**
   * Sets the domain to a continuous range of values.
   * If the domain is not set, the scale will automatically determine the domain based on the data.
   * If the domain is set, but the min or max is undefined, the scale will use the min or max of the data.
   */
  domain?: TimeseriesDomain;
  /**
   * Formats the ticks displayed along the specified axis
   */
  format?:
    | {
        x?: (value: NumberValue) => string;
        y?: (value: unknown) => string;
      }
    | undefined;
  /**
   * Formats the hovered value on the tooltip.
   *
   * Defaults to the "format" prop.
   */
  tooltipFormat?:
    | {
        x?: (value: NumberValue) => string;
        y?: (value: unknown) => string;
      }
    | undefined;
  data?: [x: number, y: number][][];
  lines: TimeSeriesLine[];
  class?: string;
}

let {
  size = $bindable(defaultSize),
  margin = defaultMargin,
  domain,
  format,
  tooltipFormat = format,
  data = [],
  lines,
  class: className = '',
}: Props = $props();

const clipPathId = uniqueId();

let div = $state.raw<HTMLDivElement>();

onMount(() => {
  const observer = new ResizeObserver(([entry]) => {
    if (entry) {
      size = {
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      };
    }
  });

  if (!div) {
    return;
  }

  observer.observe(div);

  return () => {
    if (div) {
      observer.unobserve(div);
    }
  };
});

// Flatten all lines to determine all of their extents
const flattened = $derived(data.flat(1));

const dataExtentX = $derived(extent(flattened, ([dx]) => dx));
const [xMin, xMax] = $derived(
  domain?.x
    ? [domain.x[0] ?? dataExtentX[0], domain.x[1] ?? dataExtentX[1]]
    : dataExtentX
);
const x = $derived(
  scaleTime()
    .domain([xMin ?? 0, xMax ?? 10])
    .range([margin.left, size.width - margin.right])
);

const dataExtentY = $derived(extent(flattened, ([_dx, dy]) => dy));
const [yMin, yMax] = $derived(
  domain?.y
    ? [domain.y[0] ?? dataExtentY[0], domain.y[1] ?? dataExtentY[1]]
    : dataExtentY
);
const y = $derived(
  scaleLinear()
    .domain([yMin ?? 0, yMax ?? 10])
    .range([size.height - margin.bottom, margin.top])
);

let selectedLineIndex = $state(-1);
let selectedLine = $state<TimeSeriesLine>();
let selectedData = $state<[x: number, y: number]>();

const onOut = () => {
  selectedLineIndex = -1;
  selectedLine = undefined;
  selectedData = undefined;
};

const onMove = (event: PointerEvent) => {
  if (event.currentTarget instanceof SVGElement) {
    const rect = event.currentTarget.getBoundingClientRect();
    const pointerX = event.clientX - rect.left;
    const pointerY = event.clientY - rect.top;

    let closestDistance = Number.POSITIVE_INFINITY;

    for (const [lineIndex, lineData] of data.entries()) {
      const closestPointIndex = leastIndex(lineData, ([dx]) => {
        return Math.abs(x(dx) - pointerX);
      });

      if (closestPointIndex === undefined || closestPointIndex < 0) {
        continue;
      }

      const point = lineData[closestPointIndex];

      if (!point) {
        continue;
      }

      const [px, py] = point;

      const distance = Math.hypot(x(px) - pointerX, y(py) - pointerY);

      if (distance < closestDistance) {
        selectedLineIndex = lineIndex;
        selectedLine = lines[lineIndex];
        selectedData = point;
        closestDistance = distance;
      }
    }
  }
};
</script>

<div
  bind:this={div}
  class={twMerge('relative overflow-hidden', className)}
>
  <svg
    {...size}
    viewBox="0 0 {size.width} {size.height}"
    role="none"
    class="outline-none"
    onblur={onOut}
    onpointermove={onMove}
    onpointerout={onOut}
  >
    <defs>
      <clipPath id={clipPathId}>
        <rect {...size} />
      </clipPath>
    </defs>

    <XAxis
      scale={x}
      format={format?.x}
      {...size}
      {margin}
    />

    <YAxis
      scale={y}
      format={format?.y}
      {...size}
      {margin}
    />

    {#each data as lineData, index ([...lineData, index].join(':'))}
      {@const hovered = !selectedData || selectedLineIndex === index}
      <Line
        {clipPathId}
        scale={{ x, y }}
        data={lineData}
        color={lines.length === 1
          ? theme.extend.colors['gray-9']
          : getColor(index)}
        opacity={hovered ? 1 : 0.3}
      />
    {/each}
  </svg>

  {#if selectedData}
    <Tooltip
      title={selectedLine?.title}
      scale={{ x, y }}
      data={selectedData}
      format={tooltipFormat}
    />
  {/if}
</div>

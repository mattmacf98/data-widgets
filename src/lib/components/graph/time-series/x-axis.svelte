<script lang="ts">
import type { HTMLAttributes } from 'svelte/elements';
import { axisBottom } from 'd3-axis';
import type { NumberValue, ScaleTime } from 'd3-scale';
import { select } from 'd3-selection';
import { timeFormat } from 'd3-time-format';

import type { Margin } from './size';

interface Props extends HTMLAttributes<SVGGElement> {
  scale: ScaleTime<number, number>;
  width: number;
  height: number;
  margin: Margin;
  format?: ((date: NumberValue) => string) | undefined;
}

const { scale, width, height, margin, format, ...rest }: Props = $props();

let element = $state.raw<SVGGElement>();

/**
 * From the D3 docs: https://d3js.org/d3-scale/time
 * ```
 * The following time intervals are considered for automatic ticks:
 * 1-, 5-, 15- and 30-second.
 * 1-, 5-, 15- and 30-minute.
 * 1-, 3-, 6- and 12-hour.
 * 1- and 2-day.
 * 1-week.
 * 1- and 3-month.
 * 1-year.
 * ```
 * This means that by using a ScaleTime, we are fairly confident that the following
 * "special" ticks will be present (if present in the time range)
 */

const monthFormatter = timeFormat('%b');
const dayFormatter = timeFormat('%m/%d');
const hourFormatter = timeFormat('%H:%M');

const defaultFormatter = (value: NumberValue) => {
  const date = new Date(value as number);
  if (date.getDate() === 1 && date.getHours() === 0) {
    return monthFormatter(date);
  }
  if (date.getHours() === 0) {
    return dayFormatter(date);
  }
  return hourFormatter(date);
};

const axis = $derived(
  axisBottom(scale)
    .ticks(width / 80)
    .tickFormat(format ?? defaultFormatter)
    .tickSizeOuter(0)
);

$effect.pre(() => {
  if (!element) {
    return;
  }

  select(element).call(axis);
});
</script>

<g
  transform="translate(0, {height - margin.bottom})"
  {...rest}
  bind:this={element}
/>

<script lang="ts">
import type { ScaleTime } from 'd3-scale';

import type { Coord } from './canvas-math';

export let scale: ScaleTime<number, number>;
export let origin: Coord;
/** Uses default time zone by default */
export let timeZone: string | undefined = undefined;

const lineHeight = 20;

const hourFormatter = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  timeZone,
});

const dayFormatter = new Intl.DateTimeFormat(undefined, {
  day: '2-digit',
  timeZone,
});

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: '2-digit',
  timeZone,
});

const trimLeadingZero = (str: string) =>
  str.startsWith('0') ? str.slice(1) : str;

const getDisplayHour = (date: Date) =>
  trimLeadingZero(hourFormatter.format(date));

const getDisplayDate = (date: Date) => {
  const dateParts = dateFormatter.formatToParts(date);
  return dateParts
    .map((part: Intl.DateTimeFormatPart) =>
      part.type === 'day' ? trimLeadingZero(part.value) : part.value
    )
    .join('');
};
</script>

{#each scale.ticks().slice(0, -1) as tickDate, idx}
  {@const previousTickDate = idx - 1 >= 0 ? scale.ticks()[idx - 1] : undefined}
  {@const shouldShowDay =
    idx === 0 ||
    dayFormatter.format(tickDate) !== dayFormatter.format(previousTickDate)}

  <g
    transform={`translate(${origin.x + scale(tickDate)}, ${
      origin.y + lineHeight
    })`}
  >
    <text
      text-anchor="start"
      class="fill-gray-7 text-xs"
    >
      {getDisplayHour(tickDate)}
    </text>
    {#if shouldShowDay}
      <text
        text-anchor="start"
        dy={lineHeight}
        class="fill-gray-7 text-xs">{getDisplayDate(tickDate)}</text
      >
    {/if}
  </g>
{/each}

<script lang="ts">
import type { ScaleLinear } from 'd3-scale';

export let scale: ScaleLinear<number, number>;
export let unit: string;
export let origin: { x: number; y: number };
export let width: number;
export let unitsSectionHeight: number;

const lineTextHeight = 10;
</script>

<text
  text-anchor="end"
  transform={`translate(${origin.x + width}, ${origin.y + lineTextHeight})`}
  class="fill-gray-7 text-xs"
>
  {unit}
</text>
{#each scale.ticks() as tickValue (tickValue)}
  <g
    transform={`translate(${origin.x + width}, ${
      unitsSectionHeight + scale(tickValue)
    })`}
  >
    <!-- Vertically center text with horizontal lines -->
    <text
      dy={lineTextHeight / 2 - 1}
      text-anchor="end"
      class="fill-gray-7 text-xs"
    >
      {tickValue}
    </text>
  </g>
{/each}

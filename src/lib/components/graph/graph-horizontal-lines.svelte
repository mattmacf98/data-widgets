<script lang="ts">
import type { ScaleLinear } from 'd3-scale';

import type { Coord } from './canvas-math';

export let scale: ScaleLinear<number, number>;
export let origin: Coord;
export let width: number;
</script>

{#each scale.ticks() as tickValue}
  <g transform={`translate(${origin.x}, ${origin.y + scale(tickValue)})`}>
    <line
      x2={width}
      class="stroke-gray-3 stroke-1"
    />
  </g>
{/each}

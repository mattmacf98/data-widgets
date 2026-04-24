<script lang="ts">
import type { HTMLAttributes } from 'svelte/elements';
import { axisLeft } from 'd3-axis';
import type { NumberValue, ScaleLinear } from 'd3-scale';
import { select } from 'd3-selection';

import type { Margin } from './size';

interface Props extends HTMLAttributes<SVGGElement> {
  scale: ScaleLinear<number, number>;
  height: number;
  width: number;
  margin: Margin;
  format?: ((value: NumberValue) => string) | undefined;
}

const { scale, height, width, margin, format, ...rest }: Props = $props();

let element = $state.raw<SVGGElement>();

const axis = $derived(
  axisLeft(scale)
    .ticks(height / 40)
    .tickFormat(format ?? String)
);

$effect.pre(() => {
  if (!element) {
    return;
  }

  select(element)
    .call(axis)
    .call((tag) => tag.select('.domain').remove())
    .call((tag) =>
      tag
        .selectAll('.tick line')
        .attr('x2', width - margin.left - margin.right)
        .attr('stroke-opacity', 0.1)
    );
});
</script>

<g
  transform="translate({margin.left}, 0)"
  {...rest}
  bind:this={element}
/>

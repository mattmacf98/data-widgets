<script lang="ts">
import type { NumberValue, ScaleLinear, ScaleTime } from 'd3-scale';

interface Props {
  title?: string;
  scale: {
    x: ScaleTime<number, number>;
    y: ScaleLinear<number, number>;
  };
  data: [x: number, y: number];
  format?:
    | {
        x?: (value: NumberValue) => string;
        y?: (value: unknown) => string;
      }
    | undefined;
}

const { title = '', scale, data, format }: Props = $props();

const translateX = $derived(scale.x(data[0]));
const translateY = $derived(scale.y(data[1]));

const formattedX = $derived(format?.x?.(data[0]) ?? data[0]);
const formattedY = $derived(format?.y?.(data[1]) ?? data[1]);
</script>

<div
  class="pointer-events-none absolute left-0 top-0 z-20 h-4 w-4 rounded-full bg-black"
  style:transform="translate({translateX}px, {translateY - 8}px)"
></div>
<div
  class="pointer-events-none absolute left-0 top-0 z-30 w-max -translate-y-full rounded bg-black px-3 py-2 text-xs text-white"
  style:transform="translate({translateX - 10}px, {translateY - 10}px)"
>
  <p>{title}</p>
  <p>{formattedX}</p>
  <p class="font-bold">{formattedY}</p>
</div>

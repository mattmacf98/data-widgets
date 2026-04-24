<script lang="ts">
import { onMount } from 'svelte';
import {
  arrow,
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
} from '@floating-ui/dom';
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

let referenceEl = $state.raw<HTMLDivElement>();
let floatingEl = $state.raw<HTMLDivElement>();
let arrowEl = $state.raw<HTMLDivElement>();

let floatingX = $state(0);
let floatingY = $state(0);

onMount(() => {
  if (!referenceEl || !floatingEl || !arrowEl) {
    return;
  }

  const [referenceElement, floatingElement, arrowElement] = [
    referenceEl,
    floatingEl,
    arrowEl,
  ];

  return autoUpdate(referenceElement, floatingElement, () => {
    void computePosition(referenceElement, floatingElement, {
      placement: 'top',
      middleware: [
        offset(8),
        flip(),
        shift(),
        arrow({ element: arrowElement }),
      ],
    }).then(({ x, y, middlewareData, placement }) => {
      floatingX = x;
      floatingY = y;

      if (middlewareData.arrow) {
        const { x: ax, y: ay } = middlewareData.arrow;
        const [side] = placement.split('-');
        const arrowLen = arrowElement.offsetWidth;

        const staticSide = {
          top: 'bottom',
          right: 'left',
          bottom: 'top',
          left: 'right',
        }[side ?? 'top'];

        Object.assign(arrowElement.style, {
          left: ax ? `${ax}px` : '',
          top: ay ? `${ay}px` : '',
          // Ensure the static side gets unset when
          // flipping to other placements' axes.
          right: '',
          bottom: '',
          [staticSide ?? 'top']: `${-arrowLen / 2}px`,
        });
      }
    });
  });
});
</script>

<div
  bind:this={referenceEl}
  class="pointer-events-none absolute left-0 top-0 h-2 w-2 rounded-full bg-gray-9"
  style:transform="translate({translateX - 4}px, {translateY - 4}px)"
></div>

<div
  class="pointer-events-none absolute left-0 top-0 w-max bg-gray-9 px-3 py-2 text-xs text-white"
  style:transform="translate({floatingX}px, {floatingY}px)"
  bind:this={floatingEl}
>
  <p>{title}</p>
  <p>{formattedX}</p>
  <p class="font-bold">{formattedY}</p>

  <div
    bind:this={arrowEl}
    class="absolute -z-[1] h-1.5 w-1.5 rotate-45 bg-gray-9"
  ></div>
</div>

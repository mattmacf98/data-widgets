<script lang="ts">
import type { ScaleLinear, ScaleTime } from 'd3-scale';
import { line } from 'd3-shape';

interface Props {
  clipPathId: string;
  data: [number, number][];
  scale: {
    x: ScaleTime<number, number>;
    y: ScaleLinear<number, number>;
  };
  color?: string;
  opacity?: number;
}

const {
  clipPathId,
  data,
  scale,
  color = '#000',
  opacity = 1,
}: Props = $props();

const path = $derived(
  line<[number, number | null]>()
    .defined(([_xData, yData]) => yData !== null)
    .x(([xData]) => scale.x(xData))
    .y(([_xData, yData]) => scale.y(yData ?? 0))
);

const sortedData = $derived.by(() => {
  return data.toSorted((a, b) => a[0] - b[0]);
});

const gaps = $derived.by(() => {
  const result: number[] = [];
  for (let i = 0; i < sortedData.length - 1; i += 1) {
    const current = sortedData[i];
    const next = sortedData[i + 1];
    if (current !== undefined && next !== undefined) {
      result.push(next[0] - current[0]);
    }
  }
  return result;
});

const timeGapAverage = $derived(
  gaps.reduce((acc, gap) => acc + gap, 0) / gaps.length
);

const timeGapStdDev = $derived(
  Math.sqrt(
    gaps.reduce((acc, gap) => acc + (gap - timeGapAverage) ** 2, 0) /
      gaps.length
  )
);

const dataWithGapEntries = $derived.by(() => {
  const result: [number, number | null][] = [];

  for (let i = 0; i < sortedData.length; i += 1) {
    const current = sortedData[i];
    if (!current) {
      continue;
    }
    result.push(current);

    const next = sortedData[i + 1];
    if (!next) {
      continue;
    }

    const gap = next[0] - current[0];
    if (Math.abs(gap - timeGapAverage) > 2 * Math.max(timeGapStdDev, 1000)) {
      const halfway = current[0] + gap / 2;
      // insert a "break" point with null y
      result.push([halfway, null]);
    }
  }

  return result;
});
</script>

<g clip-path="url(#{clipPathId})">
  <path
    role="img"
    fill="none"
    stroke={color}
    stroke-width="1.5px"
    stroke-opacity={opacity}
    d={path(dataWithGapEntries)}
  />
</g>

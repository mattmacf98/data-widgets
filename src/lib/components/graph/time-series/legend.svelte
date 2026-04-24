<script lang="ts">
import { Icon, Progress, Tooltip } from '@viamrobotics/prime-core';
import { theme } from '@viamrobotics/prime-core/theme';

import { getColor } from './colors';

interface Props {
  lines: { label: string; loading: boolean; hidden: boolean }[];
  onClickLine?: (index: number) => void;
}
const { lines, onClickLine }: Props = $props();

let hoveredIndex = $state<number>();
</script>

<div class="flex flex-wrap gap-4">
  {#each lines as line, index (line.label)}
    <button
      class="flex items-center gap-1 py-4 text-sm"
      onclick={() => onClickLine?.(index)}
      onmouseenter={() => (hoveredIndex = index)}
      onmouseleave={() => (hoveredIndex = undefined)}
    >
      <div
        role="img"
        class="h-2 w-6"
        style:background-color={lines.length === 1
          ? theme.extend.colors['gray-9']
          : getColor(index)}
      ></div>
      <span>{line.label}</span>
      {#if hoveredIndex === index && !line.hidden}
        <Tooltip let:tooltipID>
          <p slot="description">Toggle visibility</p>
          <Icon
            aria-describedby={tooltipID}
            name="eye-outline"
            cx="text-gray-6"
          />
        </Tooltip>
      {:else if line.hidden}
        <Tooltip let:tooltipID>
          <p slot="description">Toggle visibility</p>
          <Icon
            aria-describedby={tooltipID}
            name="eye-off-outline"
            cx="text-gray-6"
          />
        </Tooltip>
      {/if}
      <div
        class:invisible={!line.loading}
        class:aria-hidden={!line.loading}
      >
        <Progress />
      </div>
    </button>
  {/each}
</div>

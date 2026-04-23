<script lang="ts">
import type { JsonObject } from 'type-fest';

import { sortObjectKeys } from '$lib/sort';

import NestedObjectDisplay from './nested-object-display.svelte';

interface Props {
  value: JsonObject;
}

const { value }: Props = $props();

const sortedData = $derived(Object.entries(sortObjectKeys(value)));
</script>

<dl class="flex flex-col gap-y-2 font-roboto-mono">
  {#each sortedData as [key, nestedValue] (key)}
    <div class="flex gap-2">
      <dt
        class="w-[200px] min-w-[200px] truncate pr-2 font-medium text-default"
        title={key}
      >
        {key}:
      </dt>
      <dd>
        <NestedObjectDisplay value={nestedValue} />
      </dd>
    </div>
  {/each}
</dl>

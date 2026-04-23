<script lang="ts">
import type { JsonValue } from 'type-fest';

import { sortObjectKeys } from '$lib/sort';

import NestedObjectDisplay from './nested-object-display.svelte';

interface Props {
  value: JsonValue[];
}

const { value }: Props = $props();

// throw it in an object to sort the keys (sortObjectKeys is recursive)
const sortedArray = $derived(sortObjectKeys({ array: value }));
</script>

<dl class="flex flex-col gap-y-2 font-roboto-mono">
  {#each sortedArray.array as item, i (i)}
    <div class="flex gap-2">
      <dt
        class="truncate pr-2 font-medium text-default"
        title={`[${i}]`}
      >
        [{i}]:
      </dt>

      <dd>
        <NestedObjectDisplay value={item} />
      </dd>
    </div>
  {/each}
</dl>

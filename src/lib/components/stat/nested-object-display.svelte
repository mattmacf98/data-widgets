<script lang="ts">
import type { JsonValue } from 'type-fest';

interface Props {
  value: JsonValue;
}

const { value }: Props = $props();
</script>

{#if typeof value === 'object'}
  <div class="min-w-[12.5rem] border border-light bg-extralight px-3 py-2">
    <pre class="whitespace-pre-wrap"><code
        >{JSON.stringify(value, null, 2)}</code
      ></pre>
  </div>
{:else}
  <span>{JSON.stringify(value)}</span>
{/if}

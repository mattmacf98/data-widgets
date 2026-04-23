<script lang="ts">
interface Props {
  value: number;
  units: string;
}

const { value, units }: Props = $props();
</script>

<span class="flex gap-1 text-wrap text-3xl">
  <span class="font-roboto-mono font-bold text-black">
    {Number.isInteger(value) ? value : value.toFixed(2)}
  </span>
  {#if units}
    <abbr class="text-subtle-2">
      {units}
    </abbr>
  {/if}
</span>

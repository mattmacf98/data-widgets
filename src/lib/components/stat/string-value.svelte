<script lang="ts">
interface Props {
  value: string;
}

const { value }: Props = $props();
</script>

<div class="text-wrap text-3xl font-semibold text-black">
  {value}
</div>

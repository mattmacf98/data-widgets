<script lang="ts">
interface Props {
  value: boolean;
}

const { value }: Props = $props();
</script>

<div
  class={[
    'flex h-[105px] items-center justify-center border text-center text-3xl font-semibold',
    value
      ? 'border-success-medium bg-success-light text-success-dark'
      : 'border-danger-medium bg-danger-light text-danger-dark',
  ]}
>
  <div class="text-center">
    {value ? 'True' : 'False'}
  </div>
</div>

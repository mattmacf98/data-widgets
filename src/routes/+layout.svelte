<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import { QueryClient, QueryClientProvider, type QueryClientConfig } from '@tanstack/svelte-query';

	let { children } = $props();


	const queryClientConfig: QueryClientConfig = {
		defaultOptions: {
			queries: {
				refetchOnWindowFocus: false,
			},
		},
	};
	const queryClient = $derived(new QueryClient(queryClientConfig));
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
<QueryClientProvider client={queryClient}>
	{@render children()}
</QueryClientProvider>

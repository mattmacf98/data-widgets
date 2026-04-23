import adapter from '@sveltejs/adapter-static';
import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	plugins: [
		{
			name: 'fix-prime-core-theme',
			enforce: 'pre',
			transform(code, id) {
				if (!id.includes('prime-core')) return
				if (!code.includes('theme(')) return
				return code
					.replaceAll('theme(borderColor.light)', '#e4e4e6')
					.replaceAll(
						'theme(fontFamily.public-sans)',
						"'Public Sans Variable', 'Public Sans', sans-serif"
					)
					.replaceAll('theme(backgroundColor.light)', '#f7f7f8')
					.replaceAll('theme(backgroundColor.ghost-light)', 'rgba(0, 0, 0, 0.04)')
			},
		},
		tailwindcss(),
		sveltekit(),
	],
	kit: {
		// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
		// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
		// See https://svelte.dev/docs/kit/adapters for more information about adapters.
		adapter: adapter({
			pages: 'dist',
			assets: 'dist',
			fallback: undefined
		}),
		alias: {
			$lib: './src/lib'
		}
	}
};

export default config;

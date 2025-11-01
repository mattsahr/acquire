import preprocess from 'svelte-preprocess';
import adapter from '@sveltejs/adapter-static';
// import adapter from '@sveltejs/adapter-auto';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: preprocess(),
	kit: {
		// paths: { assets: "", base: "/acquire" },
		adapter: adapter({
			fallback: 'index.html'
		}),
		alias: {
            store: 'src/store',
            components: 'src/components'
        },
	}
};

export default config;

import { defineConfig, runnerImport, type Plugin } from 'vite';

/** the nonprofit row keeps its words in one file; they are written into its HTML here, so they are there before any script */
const words = (): Plugin => ({
  name: 'nonprofit-words',
  transformIndexHtml: {
    order: 'pre',
    async handler(html) {
      if (!html.includes('<!--home-->')) return html;
      const { module: m } = await runnerImport<typeof import('./src/nonprofits/page')>('./src/nonprofits/page.ts');
      return html.replace('<!--home-->', () => m.home()).replace('<!--menu-->', () => m.menu());
    },
  },
});

// Two pages, one build. The landing page never loads anything of the nonprofit row until somebody walks towards it;
// what both use (three, lenis) is one file, so the second page starts with its largest part already in the cache.
export default defineConfig({
  base: './',
  plugins: [words()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: { main: 'index.html', nonprofits: 'nonprofits/index.html' },
      output: {
        manualChunks(id: string) {
          if (process.env.SPLIT3) return id.includes('node_modules/gsap') ? 'gsap' : undefined;
          if (id.includes('node_modules/three/build')) return 'three';
          if (id.includes('node_modules/lenis')) return 'lenis';
          if (id.includes('node_modules/gsap')) return 'gsap';
          return undefined;
        },
      },
    },
  },
  server: { port: 5190, strictPort: true, hmr: false, watch: { ignored: ['**/shots/**', '**/dist/**', '**/docs/**', '**/screenshots/**', '**/debug/**'] } },
});

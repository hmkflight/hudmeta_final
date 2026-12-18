import { defineConfig } from 'vite';

// Two outputs. The normal build is code-split into dist/split/. STANDALONE=1 builds one JS file with fonts
// inlined, which scripts/standalone.mjs folds into dist/index.html: a single file that needs no sibling requests.
const standalone = process.env.STANDALONE === '1';

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    outDir: standalone ? '.standalone' : 'dist/split',
    emptyOutDir: true,
    assetsInlineLimit: standalone ? 10_000_000 : 0,
    cssCodeSplit: !standalone,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: standalone
        ? { inlineDynamicImports: true }
        : {
            // libraries in their own files, so our code can be searched and cached apart from them
            manualChunks(id: string) {
              if (id.includes('node_modules/three')) return 'three';
              if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) return 'motion';
              return undefined;
            },
          },
    },
  },
});

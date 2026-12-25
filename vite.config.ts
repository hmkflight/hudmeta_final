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

/** what a shared link looks like. The pictures need a full address, which Vercel gives the build; without one the words still go in. */
const share = (): Plugin => ({
  name: 'share-card',
  transformIndexHtml(html, ctx) {
    const np = ctx.path.includes('nonprofits'), host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const say = /name="description" content="([^"]+)"/.exec(html)?.[1] ?? '';
    const tag = (property: string, content: string) => ({ tag: 'meta', attrs: { [property.startsWith('og:') ? 'property' : 'name']: property, content }, injectTo: 'head' as const });
    const own = host ? [tag('og:url', `https://${host}/${np ? 'nonprofits/' : ''}`), tag('og:image', `https://${host}/share/${np ? 'nonprofits' : 'hudmeta'}.jpg`), tag('og:image:width', '1200'), tag('og:image:height', '630')] : [];
    return [tag('og:type', 'website'), tag('og:site_name', 'Hudmeta'), tag('og:title', np ? 'Eight website concepts for nonprofits | Hudmeta' : 'Hudmeta. Websites you can walk into.'), tag('og:description', say), tag('twitter:card', 'summary_large_image'), ...own];
  },
});

/** the row's 3D and its headline face are named in its HTML, so they are fetched beside the first script and not after it */
const early = (): Plugin => ({
  name: 'row-early',
  transformIndexHtml: {
    order: 'post',
    handler(_html, ctx) {
      if (!ctx.bundle || !ctx.path.includes('nonprofits')) return;
      const files = Object.values(ctx.bundle), scene = files.find((f) => f.type === 'chunk' && f.facadeModuleId?.endsWith('nonprofits/scene.ts'));
      const js = scene?.type === 'chunk' ? [scene.fileName, ...scene.imports] : [], font = files.find((f) => /bowlby-one-latin-400-normal.*woff2$/.test(f.fileName));
      const have = _html;
      return [
        ...js.filter((f) => !have.includes(f)).map((f) => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: `../${f}` }, injectTo: 'head' as const })),
        ...(font ? [{ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: true, href: `../${font.fileName}` }, injectTo: 'head' as const }] : []),
      ];
    },
  },
});

// Two pages, one build. The landing page never loads anything of the nonprofit row until somebody walks towards it;
// what both use (three, lenis) is one file, so the second page starts with its largest part already in the cache.
export default defineConfig({
  base: './',
  plugins: [words(), share(), early()],
  build: {
    target: ['es2020', 'safari15.4', 'chrome100'],
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: { main: 'index.html', nonprofits: 'nonprofits/index.html' },
      output: {
        manualChunks(id: string) {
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

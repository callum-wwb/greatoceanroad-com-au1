import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://greatoceanroad.com.au',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
    assets: '_assets',
  },
  // Audit finding: the previous build shipped `prefetchAll` with the `viewport`
  // strategy. With 60+ links in the chrome and ~85KB pages, scrolling to the
  // footer could speculatively download several megabytes. `hover` prefetches
  // only what the visitor shows intent to open.
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  devToolbar: { enabled: false },
});

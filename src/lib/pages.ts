/**
 * The 121 recovered page records, loaded once and shared by every route that
 * needs them (the page route, the sitemap, the search index, llms.txt).
 *
 * `import.meta.glob` is used rather than an Astro content collection because
 * the bodies are HTML fragments recovered from the previous deploy, not
 * Markdown, and they need no schema validation or rendering pipeline. They live
 * in `src/data/` rather than `src/content/` so Astro does not try to
 * auto-generate a collection for them.
 */

export interface PageData {
  path: string;
  slug: string;
  title: string;
  description: string;
  /** The pre-refresh title, kept so emoji removal stays auditable. */
  originalTitle?: string;
  originalDescription?: string;
  heading: string;
  canonical: string;
  robots: string;
  image: string;
  imageWidth: string;
  imageHeight: string;
  geo: { region: string; placename: string; position: string };
  breadcrumbs: { name: string; url: string }[];
  schema: Record<string, unknown>[];
  /** False for pages that should not appear in the XML sitemap. */
  sitemap: boolean;
  mainClass: string;
  /** True when the body contains a Leaflet map and needs the vendored CSS. */
  leaflet: boolean;
  wordCount: number;
  body: string;
}

const modules = import.meta.glob<{ default: PageData }>('../data/pages/*.json', {
  eager: true,
});

export const PAGES: PageData[] = Object.values(modules)
  .map((module) => module.default ?? (module as unknown as PageData))
  .sort((a, b) => a.path.localeCompare(b.path));

/** Pages eligible for the sitemap and the search index. */
export const INDEXABLE: PageData[] = PAGES.filter(
  (page) => page.sitemap !== false && !/noindex/i.test(page.robots ?? ''),
);

/**
 * The sitemap.
 *
 * The previous deploy served a `sitemap-index.xml` pointing at a `sitemap-0.xml`
 * where all 121 URLs shared one `lastmod` and carried `changefreq`/`priority`
 * hints Google has publicly ignored for years. This emits one flat sitemap at
 * the conventional `/sitemap.xml`, with a real revision date and the noindexed
 * pages left out. `netlify.toml` redirects the old index URL here.
 */
import type { APIRoute } from 'astro';
import { INDEXABLE } from '../lib/pages';
import { SITE } from '../data/site';


export const GET: APIRoute = () => {
  const entries = INDEXABLE
    .map((page) => {
      const loc = SITE.url + page.path;
      const image = page.image
        ? `\n    <image:image><image:loc>${page.image}</image:loc><image:title>${escapeXml(
            page.heading,
          )}</image:title></image:image>`
        : '';
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${SITE.contentRevised}</lastmod>${image}\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

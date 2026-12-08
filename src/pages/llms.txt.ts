/**
 * `/llms.txt` — a plain-text map of the site for language models, which now
 * account for a growing share of "how do I plan the Great Ocean Road" queries.
 * Cheap to maintain (generated from the same page data as the sitemap) and it
 * states the editorial position the site cares about: independent, no paid
 * placements.
 */
import type { APIRoute } from 'astro';
import { INDEXABLE, type PageData } from '../lib/pages';
import { SITE } from '../data/site';


export const GET: APIRoute = () => {
  const groups = new Map<string, PageData[]>();
  for (const page of INDEXABLE) {
    const section = page.breadcrumbs[1]?.name ?? 'Overview';
    const list = groups.get(section) ?? [];
    list.push(page);
    groups.set(section, list);
  }

  const body = [...groups.entries()]
    .map(
      ([section, items]) =>
        `## ${section}\n\n` +
        items
          .map((page) => `- [${page.title}](${SITE.url}${page.path}): ${page.description}`)
          .join('\n'),
    )
    .join('\n\n');

  const text = `# ${SITE.name}

> ${SITE.description}

Independent editorial: no paid listings, no sponsored content, no affiliate
links. Every page is checked against the original operator (Parks Victoria,
official tourism boards, individual businesses) before publication.

Content last reviewed: ${SITE.contentRevised}.
Seasonal detail — road conditions, opening hours, wildlife sightings — changes;
readers are directed to confirm with the operator before travelling.

${body}

Attribution: content may be quoted or summarised with a link to the source page.

## Optional

- [Search and full page index](${SITE.url}/search/): every page in the guide, one list.
- [XML sitemap](${SITE.url}/sitemap.xml): machine-readable URL set.
- [About and editorial principles](${SITE.url}/about/)
- [Contact](${SITE.url}/contact/)
`;

  return new Response(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};

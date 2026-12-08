/**
 * The search index: one small JSON file, fetched on first interaction with the
 * search field rather than on page load.
 *
 * Only titles, headings, descriptions and a keyword line are indexed. Full-text
 * would be ~2.4MB before compression, which is not a reasonable download for a
 * type-ahead on a static site; these fields cover the way people actually
 * search a travel guide (place names, durations, animals, activities).
 */
import type { APIRoute } from 'astro';
import { INDEXABLE } from '../lib/pages';


/** Section headings make good search keys — they are what the page answers. */
function headings(body: string): string {
  const found = body.match(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/g) ?? [];
  return found
    .map((tag) => tag.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
    .join(' · ')
    .slice(0, 600);
}

export const GET: APIRoute = () => {
  const entries = INDEXABLE.map((page) => ({
      path: page.path,
      title: page.title,
      description: page.description,
      heading: page.heading,
      keywords: [
        page.breadcrumbs.map((crumb) => crumb.name).join(' '),
        headings(page.body),
      ]
        .filter(Boolean)
        .join(' · '),
  }));

  return new Response(JSON.stringify(entries), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};

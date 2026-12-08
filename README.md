# greatoceanroad.com.au

The independent guide to Australia's Great Ocean Road. Static, SEO-first, image-rich.

## Stack

- **Framework:** [Astro 5](https://astro.build) — static-first, ships near-zero JS
- **Styling:** [Tailwind CSS 3](https://tailwindcss.com) with a custom design system
- **Content:** Astro pages + a single `data/site.ts` for shared data (nav, FAQs, attractions)
- **Images:** WebP, generated via [Replicate](https://replicate.com) (flux-1.1-pro for photography, recraft-v3 for brand marks)
- **SEO:** Per-page JSON-LD schema, sitemap-index, OG/Twitter meta, semantic HTML, fluid type, lazy-loaded images, preloaded hero font

## Project layout

```
site/
├── astro.config.mjs       # Astro + sitemap + Tailwind config
├── tailwind.config.mjs    # Brand palette, type scale, components
├── package.json
├── public/                # Static assets, served as-is
│   ├── brand/             # Logo
│   ├── images/            # Generated photography
│   ├── favicon.ico, *.png # Favicon set
│   ├── site.webmanifest
│   └── robots.txt
└── src/
    ├── layouts/
    │   └── BaseLayout.astro    # SEO head, JSON-LD, Header/Footer wrap
    ├── components/             # Hero, AttractionCard, FAQAccordion, Figure, Breadcrumbs, Header, Footer
    ├── pages/                  # File-based routing — index.astro, twelve-apostles.astro, ...
    ├── data/site.ts            # Shared site data, nav, FAQ, featured attractions
    └── styles/global.css       # Tailwind base + component layer
```

## Getting started

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output to dist/
npm run preview  # preview the production build locally
```

## Adding a new page

1. Create the page file in `src/pages/`. Filename = URL slug.
2. Import `BaseLayout` and pass `title`, `description`, `path`, plus optional `schema`/`ogImage`.
3. Use `Hero`, `AttractionCard`, `FAQAccordion`, `Figure`, `Breadcrumbs` for consistent UI.
4. Internal-link to and from the homepage and parent town/attraction pages.

### Title / meta spec (project rule)

- **Title:** max 70 characters, exactly 3 emojis, no brand suffix, generic keywords first.
- **Meta description:** max 160 characters, exactly 3 emojis.

`BaseLayout` warns at build time if you exceed those limits.

## Adding new images via Replicate

1. Open `outputs/submit_batch.py` (in the parent project workspace, not the site repo).
2. Add a new entry to `ALL_JOBS` with: slug, model, input dict, SEO filename, alt text.
3. Run with `REPLICATE_API_TOKEN` set in env. Outputs land in `site/public/images/`.

### Image SEO conventions

- Filenames: keyword-first, descriptors after: `loch-ard-gorge-turquoise-cove.webp`.
- Alt text: name the location and describe the scene.
- Captions: add context the alt doesn't (history, photo time, geology).
- Use the `<Figure>` component — it sets `width`/`height` to prevent CLS and adds the caption automatically.

## Hosting

The build output is plain static HTML in `dist/` — deployable to:

- **Netlify** (recommended; the build command is `npm run build`, publish dir `dist`)
- **Cloudflare Pages**
- **Vercel**
- Any static host

Set `site: "https://greatoceanroad.com.au"` in `astro.config.mjs` (already set) so absolute URLs in sitemap/canonical/OG work.

## Performance targets

- LCP < 2.0s
- INP < 200ms
- CLS < 0.05
- Lighthouse: 95+ across the board

Hero image is `fetchpriority="high"`, all other images lazy-load. The critical font weight (Fraunces 800) is preloaded.

## Accessibility

- All text/background combinations are WCAG AA or AAA.
- Skip-to-content link in `BaseLayout`.
- Focus-visible ring on every focusable element.
- `prefers-reduced-motion` honoured.

## Content production checklist

For each new pillar page:

- [ ] 1500+ words
- [ ] Hero image with proper alt
- [ ] At least 2 in-content figures with captions
- [ ] FAQ section with 6–10 questions (uses `FAQAccordion` → emits `FAQPage` schema)
- [ ] Internal links: up (parent), down (children), sideways (3 sister pages)
- [ ] Breadcrumbs component
- [ ] JSON-LD schema appropriate to page type (`TouristAttraction`, `Place`, `TouristTrip`, etc.)
- [ ] Title checked for ≤ 70 chars + 3 emojis
- [ ] Meta description checked for ≤ 160 chars + 3 emojis

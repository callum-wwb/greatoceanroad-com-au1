// Single source of truth for site-wide data.
// Pages import from here so meta/links stay consistent.

export const SITE = {
  domain: 'greatoceanroad.com.au',
  url: 'https://greatoceanroad.com.au',
  name: 'Great Ocean Road Guide',
  shortName: 'Great Ocean Road',
  defaultLocale: 'en-AU',
  locale: 'en-AU',
  ogLocale: 'en_AU',
  themeColor: '#0B3B4F',
  description:
    'Independent travel guide to Australia’s Great Ocean Road — every attraction, town, walk and detour from Torquay to Allansford.',
  logo: '/brand/logo.svg',
  /**
   * Google's logo requirements for rich results are a raster image; an SVG is
   * ignored. The previous Organization markup pointed only at the SVG.
   */
  logoRaster: '/icon-512x512.png',
  logoRasterWidth: 512,
  logoRasterHeight: 512,
  analyticsId: 'G-GHG7ZHFHXE',
  /**
   * The date this content set was last edited. The recovered pages carried no
   * publication or revision dates at all, which cost the site an eligibility
   * signal on a topic where currency matters (road closures, seasonal access).
   * Bump it when a pass is actually done — it is a freshness claim, so it
   * should stay true. Per-page dates should replace it as pages are
   * individually edited from here.
   */
  contentRevised: '2026-09-01',
  /** Alias of `contentRevised`, kept so the two names cannot drift apart. */
  reviewed: '2026-09-01',
  /**
   * Accounts the publisher controls. Asserted in `sameAs` below; the Facebook
   * URL is listed here for reference but deliberately left out of `sameAs`,
   * because it resolved to a location page for Apollo Bay rather than a
   * publisher profile.
   */
  social: {
    instagram: 'https://instagram.com/greatoceanroad',
    facebook: 'https://facebook.com/greatoceanroad',
    pinterest: 'https://pinterest.com/greatoceanroad',
  },
  /**
   * `sameAs` should list only accounts the publisher controls. The two below
   * are kept pending the owner confirming the handles; nothing on the site
   * links to any of them.
   */
  sameAs: [
    'https://instagram.com/greatoceanroad',
    'https://pinterest.com/greatoceanroad',
  ],
};

/** Absolute URL for a site-relative path. */
export function absolute(path: string): string {
  if (/^https?:/.test(path)) return path;
  return SITE.url + (path.startsWith('/') ? path : `/${path}`);
}

// Top-level navigation
export const NAV = [
  { label: "Attractions", href: "/attractions/" },
  { label: "Itineraries", href: "/itineraries/" },
  { label: "Towns", href: "/towns/" },
  { label: "Drive", href: "/drive/" },
  { label: "Wildlife", href: "/wildlife/" },
  { label: "Plan", href: "/plan/" },
];

// Footer link groups
export const FOOTER_LINKS = [
  {
    title: "Top Attractions",
    links: [
      { label: "Twelve Apostles", href: "/twelve-apostles/" },
      { label: "Loch Ard Gorge", href: "/loch-ard-gorge/" },
      { label: "Bells Beach", href: "/bells-beach/" },
      { label: "Memorial Arch", href: "/memorial-arch/" },
      { label: "Split Point Lighthouse", href: "/split-point-lighthouse/" },
      { label: "Cape Otway", href: "/cape-otway-lightstation/" },
    ],
  },
  {
    title: "Towns",
    links: [
      { label: "Apollo Bay", href: "/towns/apollo-bay/" },
      { label: "Lorne", href: "/towns/lorne/" },
      { label: "Port Campbell", href: "/towns/port-campbell/" },
      { label: "All towns", href: "/towns/" },
    ],
  },
  {
    title: "Itineraries",
    links: [
      { label: "1-day road trip", href: "/itineraries/1-day/" },
      { label: "3-day classic", href: "/itineraries/3-day/" },
      { label: "7-day deep dive", href: "/itineraries/7-day/" },
      { label: "All itineraries", href: "/itineraries/" },
    ],
  },
  {
    title: "Plan",
    links: [
      { label: "When to visit", href: "/plan/when-to-visit/" },
      { label: "From Melbourne", href: "/plan/from-melbourne/" },
      { label: "Map", href: "/map/" },
      { label: "Wildlife", href: "/wildlife/" },
    ],
  },
];

export type Attraction = {
  slug: string;
  title: string;
  blurb: string;
  longBlurb?: string;
  image: string;
  alt: string;
  href: string;
  chip?: string;
  region: "surf-coast" | "otways" | "shipwreck-coast";
  geo?: { lat: number; lng: number };
};

// Master attractions list — drives /attractions/ hub + homepage grid
export const ATTRACTIONS: Attraction[] = [
  {
    slug: "twelve-apostles",
    title: "The Twelve Apostles",
    blurb: "Limestone giants rising from the Southern Ocean — the road's most photographed scene.",
    longBlurb: "Eight surviving limestone sea stacks, up to 45 metres high, rising from the surf below the Port Campbell cliffs. The most iconic stop on the entire road.",
    image: "/images/twelve-apostles-sunset-viewpoint.webp",
    alt: "The Twelve Apostles glowing amber at sunset, viewed from the cliff-top boardwalk",
    href: "/twelve-apostles/",
    chip: "Iconic",
    region: "shipwreck-coast",
    geo: { lat: -38.6663, lng: 143.1037 },
  },
  {
    slug: "loch-ard-gorge",
    title: "Loch Ard Gorge",
    blurb: "Turquoise water, towering cliffs, and one of Australia's most haunting shipwreck stories.",
    longBlurb: "A hidden cove ringed by 70-metre limestone cliffs, with a thin white-sand beach and a 19th-century shipwreck story attached. Walk down the steps to the beach for the strongest sense of scale.",
    image: "/images/loch-ard-gorge-turquoise-cove.webp",
    alt: "Loch Ard Gorge cove with turquoise water surrounded by limestone cliffs near Port Campbell",
    href: "/loch-ard-gorge/",
    chip: "Must-stop",
    region: "shipwreck-coast",
    geo: { lat: -38.6336, lng: 143.0734 },
  },
  {
    slug: "memorial-arch",
    title: "Memorial Arch",
    blurb: "The wooden arch at Eastern View marks the symbolic gateway to the Great Ocean Road.",
    longBlurb: "The wooden arch at Eastern View commemorates the WWI servicemen who built the road — and marks the official photo stop where most road trips begin.",
    image: "/images/memorial-arch-eastern-view-great-ocean-road.webp",
    alt: "Memorial Arch at Eastern View marking the start of the Great Ocean Road",
    href: "/memorial-arch/",
    chip: "Photo stop",
    region: "surf-coast",
    geo: { lat: -38.4866, lng: 144.0883 },
  },
  {
    slug: "split-point-lighthouse",
    title: "Split Point Lighthouse",
    blurb: "The 'White Queen' of Aireys Inlet — coastal walks, ocean views, and Round The Twist nostalgia.",
    longBlurb: "The white-and-red 1891 lighthouse on the Aireys Inlet headland — climb the tower, walk the cliff path, and find the spots used in the cult Australian kids' show Round the Twist.",
    image: "/images/split-point-lighthouse-aireys-inlet.webp",
    alt: "Split Point Lighthouse on the Aireys Inlet headland along the Great Ocean Road",
    href: "/split-point-lighthouse/",
    chip: "Lighthouse",
    region: "surf-coast",
    geo: { lat: -38.4634, lng: 144.1077 },
  },
  {
    slug: "bells-beach",
    title: "Bells Beach",
    blurb: "Australia's surfing temple — home to the Rip Curl Pro and some of the world's longest right-handers.",
    longBlurb: "Australia's most famous surf break, home to the Rip Curl Pro Easter contest since 1961. The cliff-top viewing platform is the best place to watch the world tour or the daily local pack.",
    image: "/images/bells-beach-surfer-wave.webp",
    alt: "Surfer on a peeling wave at Bells Beach with sandstone cliff backdrop",
    href: "/bells-beach/",
    chip: "Surf",
    region: "surf-coast",
    geo: { lat: -38.3711, lng: 144.2832 },
  },
  {
    slug: "cape-otway-lightstation",
    title: "Cape Otway Lightstation",
    blurb: "Mainland Australia's oldest surviving lighthouse, built in 1848 on the wild southern cape.",
    longBlurb: "Mainland Australia's oldest surviving lighthouse, perched on a 90-metre cliff above Bass Strait. Climb the tower for sweeping coast views and walk the surrounding tea-tree scrub to spot wild koalas.",
    image: "/images/cape-otway-lightstation-historic-tower.webp",
    alt: "Cape Otway Lightstation, mainland Australia's oldest surviving lighthouse",
    href: "/cape-otway-lightstation/",
    chip: "Heritage",
    region: "otways",
    geo: { lat: -38.8566, lng: 143.5084 },
  },
  {
    slug: "gibson-steps",
    title: "Gibson Steps",
    blurb: "86 wooden steps cut into the cliff — the only beach access beneath the Apostles.",
    image: "/images/gibson-steps-staircase-cliff.webp",
    alt: "Wooden staircase descending limestone cliff to beach at Gibson Steps, Great Ocean Road",
    href: "/gibson-steps/",
    chip: "Walk",
    region: "shipwreck-coast",
    geo: { lat: -38.6566, lng: 143.1334 },
  },
  {
    slug: "london-arch",
    title: "London Arch",
    blurb: "Formerly London Bridge — the inland span collapsed in 1990, stranding two tourists.",
    image: "/images/london-arch-port-campbell-sea-stack.webp",
    alt: "London Arch limestone formation along the Great Ocean Road near Port Campbell",
    href: "/london-arch/",
    chip: "Historic",
    region: "shipwreck-coast",
    geo: { lat: -38.6249, lng: 142.9251 },
  },
  {
    slug: "great-otway-national-park",
    title: "Great Otway National Park",
    blurb: "Towering mountain ash, glow worms, waterfalls, and the koala-thick Otway forest.",
    image: "/images/great-otway-national-park-rainforest.webp",
    alt: "Great Otway National Park rainforest with mountain ash and tree ferns",
    href: "/great-otway-national-park/",
    chip: "Nature",
    region: "otways",
    geo: { lat: -38.7833, lng: 143.5333 },
  },
  {
    slug: "erskine-falls",
    title: "Erskine Falls",
    blurb: "30-metre waterfall plunging into a tree-fern gully ten minutes from Lorne.",
    image: "/images/erskine-falls-otway-rainforest.webp",
    alt: "Erskine Falls cascading through temperate rainforest in Great Otway National Park",
    href: "/erskine-falls/",
    chip: "Waterfall",
    region: "otways",
    geo: { lat: -38.5066, lng: 143.9384 },
  },
];

// Featured for homepage — first 6
export const FEATURED_ATTRACTIONS = ATTRACTIONS.slice(0, 6);

export type Town = {
  slug: string;
  title: string;
  blurb: string;
  image: string;
  alt: string;
  href: string;
  population?: number;
  distanceFromMelbourneKm: number;
  region: "surf-coast" | "otways" | "shipwreck-coast" | "west";
};

export const TOWNS: Town[] = [
  {
    slug: "torquay",
    title: "Torquay",
    blurb: "The official start of the Great Ocean Road and Australia's surf capital.",
    image: "/images/torquay-surf-coast-aerial.webp",
    alt: "Aerial view of Torquay surf coast at the start of the Great Ocean Road",
    href: "/towns/torquay/",
    population: 18000,
    distanceFromMelbourneKm: 100,
    region: "surf-coast",
  },
  {
    slug: "anglesea",
    title: "Anglesea",
    blurb: "Family beach town famous for the kangaroos that graze the local golf course.",
    image: "/images/anglesea-coastal-town-beach.webp",
    alt: "Anglesea coastal town and beach along the Great Ocean Road",
    href: "/towns/anglesea/",
    population: 2500,
    distanceFromMelbourneKm: 110,
    region: "surf-coast",
  },
  {
    slug: "aireys-inlet",
    title: "Aireys Inlet",
    blurb: "The Split Point Lighthouse, dramatic headlands, and the cult show Round the Twist.",
    image: "/images/split-point-lighthouse-aireys-inlet.webp",
    alt: "Split Point Lighthouse on the Aireys Inlet headland",
    href: "/towns/aireys-inlet/",
    population: 1200,
    distanceFromMelbourneKm: 125,
    region: "surf-coast",
  },
  {
    slug: "lorne",
    title: "Lorne",
    blurb: "Resort-town energy: pier sunrises, Erskine Falls, the best cafés on the road.",
    image: "/images/lorne-pier-sunrise-loutit-bay.webp",
    alt: "Lorne pier at sunrise over calm Loutit Bay along the Great Ocean Road",
    href: "/towns/lorne/",
    population: 1100,
    distanceFromMelbourneKm: 145,
    region: "surf-coast",
  },
  {
    slug: "apollo-bay",
    title: "Apollo Bay",
    blurb: "Crescent beach, fishing harbour, gateway to the Otway rainforest.",
    image: "/images/apollo-bay-aerial-coastal-town.webp",
    alt: "Aerial view of Apollo Bay coastal town with crescent beach and Otway hills",
    href: "/towns/apollo-bay/",
    population: 1600,
    distanceFromMelbourneKm: 190,
    region: "otways",
  },
  {
    slug: "port-campbell",
    title: "Port Campbell",
    blurb: "The closest town to the Twelve Apostles — a tiny, pretty harbour with proper restaurants.",
    image: "/images/port-campbell-harbour-cove.webp",
    alt: "Port Campbell harbour cove with fishing boats and sandstone cliffs",
    href: "/towns/port-campbell/",
    population: 600,
    distanceFromMelbourneKm: 285,
    region: "shipwreck-coast",
  },
  {
    slug: "warrnambool",
    title: "Warrnambool",
    blurb: "The official western end — winter whale-watching at Logans Beach, regional dining scene.",
    image: "/images/warrnambool-coastal-aerial.webp",
    alt: "Aerial view of Warrnambool coastal town and Lady Bay",
    href: "/towns/warrnambool/",
    population: 35000,
    distanceFromMelbourneKm: 265,
    region: "west",
  },
  {
    slug: "port-fairy",
    title: "Port Fairy",
    blurb: "Victoria's prettiest historic town — bluestone cottages, working harbour, shearwater colony.",
    image: "/images/port-fairy-historic-harbour.webp",
    alt: "Port Fairy historic harbour with fishing boats and bluestone buildings",
    href: "/towns/port-fairy/",
    population: 3500,
    distanceFromMelbourneKm: 295,
    region: "west",
  },
  {
    slug: "princetown",
    title: "Princetown",
    blurb: "The closest village to the Twelve Apostles — quiet, tiny, with a wetland and river estuary.",
    image: "/images/princetown-village-gellibrand-river.webp",
    alt: "Princetown village and Gellibrand River near the Twelve Apostles",
    href: "/towns/princetown/",
    population: 100,
    distanceFromMelbourneKm: 275,
    region: "shipwreck-coast",
  },
  {
    slug: "peterborough",
    title: "Peterborough",
    blurb: "Small fishing village with a sheltered cove between the Bay of Islands and London Arch.",
    image: "/images/peterborough-fishing-village.webp",
    alt: "Peterborough fishing village along the Great Ocean Road",
    href: "/towns/peterborough/",
    population: 200,
    distanceFromMelbourneKm: 305,
    region: "shipwreck-coast",
  },
];

export const FEATURED_TOWNS = TOWNS.filter((t) =>
  ["apollo-bay", "lorne", "port-campbell"].includes(t.slug),
);

// Cluster sub-pages each town can have. The href is computed at usage site:
// `/towns/{townSlug}/{clusterSlug}/`
export type TownClusterLink = {
  slug: string;
  label: string;
  blurb: string;
  icon: "stay" | "things" | "food" | "beach" | "drive";
};

export const TOWN_CLUSTER_LINKS: TownClusterLink[] = [
  {
    slug: "where-to-stay",
    label: "Where to stay",
    blurb: "Hotels, motels, holiday rentals, caravan parks — every option ranked.",
    icon: "stay",
  },
  {
    slug: "things-to-do",
    label: "Things to do",
    blurb: "Every attraction, walk and activity in town and within 30 minutes.",
    icon: "things",
  },
  {
    slug: "restaurants",
    label: "Restaurants & cafés",
    blurb: "The full eating-out shortlist — breakfast, lunch, dinner, drinks.",
    icon: "food",
  },
  {
    slug: "beaches",
    label: "Beaches",
    blurb: "Where to swim, surf, walk or just sit — and where to avoid.",
    icon: "beach",
  },
  {
    slug: "getting-here",
    label: "Getting here",
    blurb: "Drive times, routes, parking, public transport, EV charging.",
    icon: "drive",
  },
];

// Towns that have a full cluster published. Add as you build them.
export const TOWNS_WITH_CLUSTERS = [
  "lorne", "apollo-bay", "port-campbell", "torquay",
  "aireys-inlet", "anglesea", "warrnambool", "port-fairy",
  "princetown", "peterborough",
];

// ---------------------- STOPS ----------------------
// Master list of stops along the Great Ocean Road, used by:
//   - /great-ocean-road-stops/ (the master "all stops" page)
//   - The interactive map component (mapPosition is %-based on a 16:9 illustrated map)
//   - Future programmatic pages (e.g. /things-to-do-near-{town}/)
//
// regionOrder: 1 = Surf Coast (east), 2 = Otways (middle), 3 = Shipwreck Coast (west)
// The list is ordered roughly east → west to match driving direction.
//
// mapPosition coordinates assume an illustrated map oriented east (left) → west (right),
// with a north-facing landmass occupying the top half of the image. Tweak per actual artwork.

export type StopCategory =
  | "town"
  | "attraction"
  | "lighthouse"
  | "lookout"
  | "wildlife"
  | "waterfall"
  | "beach"
  | "surf"
  | "rainforest";

export type Stop = {
  slug: string;
  title: string;
  shortBlurb: string; // ≤ 80 chars, used in cards + tooltips
  longBlurb: string; // ~140 chars, body of stops page
  region: "surf-coast" | "otways" | "shipwreck-coast";
  regionOrder: 1 | 2 | 3;
  category: StopCategory;
  href: string; // existing page URL or anchor; falls back to # if not built
  /** %-based position on the illustrated map (left/top from 0 to 100). */
  mapPosition: { x: number; y: number };
  /** approximate driving distance from Melbourne CBD in km */
  distanceFromMelbourneKm: number;
  /** Real geographic coordinates for Leaflet map. */
  geo?: { lat: number; lng: number };
};

export const STOPS: Stop[] = [
  // ---------- Surf Coast (east) ----------
  {
    slug: "torquay",
    title: "Torquay",
    shortBlurb: "Surf capital of Australia and the road's official start.",
    longBlurb: "The official starting point of the Great Ocean Road and home of Bells Beach, Rip Curl, Quiksilver and the Australian National Surfing Museum.",
    region: "surf-coast", regionOrder: 1, category: "town",
    href: "/towns/torquay/",
    mapPosition: { x: 8, y: 32 }, distanceFromMelbourneKm: 100,
  },
  {
    slug: "bells-beach",
    title: "Bells Beach",
    shortBlurb: "Australia's most famous surf break and home of the Rip Curl Pro.",
    longBlurb: "World-famous reef break, host of the Rip Curl Pro since 1961, and one of the most reliably good waves on the planet. Cliff-top viewing platform.",
    region: "surf-coast", regionOrder: 1, category: "surf",
    href: "/bells-beach/",
    mapPosition: { x: 11, y: 38 }, distanceFromMelbourneKm: 105,
  },
  {
    slug: "anglesea",
    title: "Anglesea",
    shortBlurb: "Family beach town and the kangaroo-grazed golf course.",
    longBlurb: "Patrolled main beach, kangaroos on the Anglesea Golf Course fairways, and a relaxed family-holiday vibe along the Surf Coast.",
    region: "surf-coast", regionOrder: 1, category: "town",
    href: "/towns/anglesea/",
    mapPosition: { x: 14, y: 41 }, distanceFromMelbourneKm: 110,
  },
  {
    slug: "memorial-arch",
    title: "Memorial Arch",
    shortBlurb: "The wooden gateway marking the road's symbolic start.",
    longBlurb: "Wooden archway at Eastern View commemorating the WWI servicemen who built the road. The official photo stop where most road trips begin.",
    region: "surf-coast", regionOrder: 1, category: "lookout",
    href: "/memorial-arch/",
    mapPosition: { x: 16, y: 44 }, distanceFromMelbourneKm: 110,
  },
  {
    slug: "aireys-inlet",
    title: "Aireys Inlet",
    shortBlurb: "Quiet lighthouse town with the famous Round the Twist headland.",
    longBlurb: "Smaller and quieter than Lorne, with the Split Point Lighthouse on the headland and excellent cafés along the Great Ocean Road.",
    region: "surf-coast", regionOrder: 1, category: "town",
    href: "/towns/aireys-inlet/",
    mapPosition: { x: 19, y: 47 }, distanceFromMelbourneKm: 125,
  },
  {
    slug: "split-point-lighthouse",
    title: "Split Point Lighthouse",
    shortBlurb: "The 1891 'White Queen' on the Aireys Inlet headland.",
    longBlurb: "Historic 1891 lighthouse with daily tower tours, cliff-top walking loop, and the famous Round the Twist filming locations.",
    region: "surf-coast", regionOrder: 1, category: "lighthouse",
    href: "/split-point-lighthouse/",
    mapPosition: { x: 20, y: 50 }, distanceFromMelbourneKm: 127,
  },
  {
    slug: "lorne",
    title: "Lorne",
    shortBlurb: "The road's prettiest town — pier, café strip, swimming bay.",
    longBlurb: "Resort-town energy: pier sunrises, Erskine Falls fifteen minutes inland, the best café strip on the road, and the safest swimming bay outside Apollo Bay.",
    region: "surf-coast", regionOrder: 1, category: "town",
    href: "/towns/lorne/",
    mapPosition: { x: 26, y: 53 }, distanceFromMelbourneKm: 145,
  },
  {
    slug: "erskine-falls",
    title: "Erskine Falls",
    shortBlurb: "30-metre waterfall in a tree-fern gully behind Lorne.",
    longBlurb: "The most accessible Otway waterfall, fifteen minutes inland from Lorne. 230 wooden steps drop into a deep tree-fern gully.",
    region: "otways", regionOrder: 2, category: "waterfall",
    href: "/erskine-falls/",
    mapPosition: { x: 29, y: 47 }, distanceFromMelbourneKm: 155,
  },
  {
    slug: "kennett-river",
    title: "Kennett River",
    shortBlurb: "The most reliable wild koala spotting on the road.",
    longBlurb: "Quiet beach town and koala-spotting forest. Drive Grey River Road slowly for almost-guaranteed koala sightings in the eucalyptus canopy.",
    region: "surf-coast", regionOrder: 1, category: "wildlife",
    href: "/wildlife/koalas/",
    mapPosition: { x: 33, y: 56 }, distanceFromMelbourneKm: 170,
  },
  // ---------- Otways (middle) ----------
  {
    slug: "apollo-bay",
    title: "Apollo Bay",
    shortBlurb: "Midpoint town: working harbour, best food scene, Otway gateway.",
    longBlurb: "The geographic midpoint of the road. Working fishing harbour, the best food scene anywhere along the route, and the gateway to Cape Otway.",
    region: "otways", regionOrder: 2, category: "town",
    href: "/towns/apollo-bay/",
    mapPosition: { x: 39, y: 60 }, distanceFromMelbourneKm: 190,
  },
  {
    slug: "maits-rest",
    title: "Maits Rest",
    shortBlurb: "30-min boardwalk loop through soft Otway tree-fern gully.",
    longBlurb: "Short, fully accessible boardwalk loop through one of the most photogenic temperate rainforest gullies in the Otways.",
    region: "otways", regionOrder: 2, category: "rainforest",
    href: "/great-otway-national-park/#maits-rest",
    mapPosition: { x: 41, y: 64 }, distanceFromMelbourneKm: 205,
  },
  {
    slug: "cape-otway-lightstation",
    title: "Cape Otway Lightstation",
    shortBlurb: "Mainland Australia's oldest lighthouse, built in 1848.",
    longBlurb: "1848 sandstone tower on a 90-metre cliff above Bass Strait. Twelve-kilometre koala drive in. Heritage cottage stays.",
    region: "otways", regionOrder: 2, category: "lighthouse",
    href: "/cape-otway-lightstation/",
    mapPosition: { x: 43, y: 76 }, distanceFromMelbourneKm: 215,
  },
  {
    slug: "great-otway-national-park",
    title: "Great Otway National Park",
    shortBlurb: "Towering mountain ash, glow worms and tree-fern rainforest.",
    longBlurb: "240,000 hectares of temperate rainforest covering the Otway Ranges — waterfalls, glow worm gullies, mountain ash forest and the Otway Fly.",
    region: "otways", regionOrder: 2, category: "rainforest",
    href: "/great-otway-national-park/",
    mapPosition: { x: 41, y: 50 }, distanceFromMelbourneKm: 200,
  },
  {
    slug: "otway-fly",
    title: "Otway Fly Treetop Walk",
    shortBlurb: "600-metre steel walkway 25 metres above the canopy.",
    longBlurb: "Elevated steel walkway above the rainforest canopy plus a 47-metre spiral lookout tower. Family-friendly and step-free.",
    region: "otways", regionOrder: 2, category: "rainforest",
    href: "/otway-fly/",
    mapPosition: { x: 38, y: 47 }, distanceFromMelbourneKm: 235,
  },
  {
    slug: "triplet-falls",
    title: "Triplet Falls",
    shortBlurb: "Three-stepped cascade in deep Otway rainforest.",
    longBlurb: "1.5 km loop walk to a multi-stepped cascade hidden in the deepest section of the Otway rainforest. Less visited than Erskine.",
    region: "otways", regionOrder: 2, category: "waterfall",
    href: "/wildlife/waterfalls/",
    mapPosition: { x: 39, y: 51 }, distanceFromMelbourneKm: 230,
  },
  {
    slug: "hopetoun-falls",
    title: "Hopetoun Falls",
    shortBlurb: "30-metre cascade with a steep walk-down to the base.",
    longBlurb: "Steep but short walk down to the base of a 30-metre cascade. Photogenic in any weather, magical after rain.",
    region: "otways", regionOrder: 2, category: "waterfall",
    href: "/wildlife/waterfalls/",
    mapPosition: { x: 40, y: 54 }, distanceFromMelbourneKm: 230,
  },
  // ---------- Shipwreck Coast (west) ----------
  {
    slug: "gibson-steps",
    title: "Gibson Steps",
    shortBlurb: "86 steps to the only beach access beneath the Apostles.",
    longBlurb: "Wooden staircase cut into the cliff — the only place where you can walk on the beach beneath two of the Twelve Apostles.",
    region: "shipwreck-coast", regionOrder: 3, category: "attraction",
    href: "/gibson-steps/",
    mapPosition: { x: 56, y: 67 }, distanceFromMelbourneKm: 270,
  },
  {
    slug: "twelve-apostles",
    title: "Twelve Apostles",
    shortBlurb: "Eight limestone giants — the road's signature view.",
    longBlurb: "The most-photographed coastal view in Australia. Eight surviving limestone sea stacks rising up to 45 metres from the Southern Ocean.",
    region: "shipwreck-coast", regionOrder: 3, category: "attraction",
    href: "/twelve-apostles/",
    mapPosition: { x: 58, y: 69 }, distanceFromMelbourneKm: 275,
  },
  {
    slug: "loch-ard-gorge",
    title: "Loch Ard Gorge",
    shortBlurb: "Turquoise cove with a famous 1878 shipwreck story.",
    longBlurb: "Hidden cove ringed by 70-metre limestone cliffs, with beach access via wooden steps and the Loch Ard shipwreck cemetery.",
    region: "shipwreck-coast", regionOrder: 3, category: "attraction",
    href: "/loch-ard-gorge/",
    mapPosition: { x: 60, y: 71 }, distanceFromMelbourneKm: 280,
  },
  {
    slug: "port-campbell",
    title: "Port Campbell",
    shortBlurb: "Closest town to the Twelve Apostles — sheltered harbour.",
    longBlurb: "Small protected harbour town twelve minutes from the Twelve Apostles. Strategic overnight base for sunrise + sunset visits.",
    region: "shipwreck-coast", regionOrder: 3, category: "town",
    href: "/towns/port-campbell/",
    mapPosition: { x: 63, y: 71 }, distanceFromMelbourneKm: 285,
  },
  {
    slug: "london-arch",
    title: "London Arch",
    shortBlurb: "Formerly London Bridge — collapsed in 1990.",
    longBlurb: "Sea stack and former natural bridge until the inland span collapsed in 1990, stranding two tourists on the offshore arch.",
    region: "shipwreck-coast", regionOrder: 3, category: "attraction",
    href: "/london-arch/",
    mapPosition: { x: 67, y: 72 }, distanceFromMelbourneKm: 295,
  },
  {
    slug: "the-grotto",
    title: "The Grotto",
    shortBlurb: "Sea-arch viewing platform sitting below sea level at high tide.",
    longBlurb: "Stairway down to a sea-carved arch with a viewing platform in a natural pool. The closest you'll stand to the open ocean on the Shipwreck Coast.",
    region: "shipwreck-coast", regionOrder: 3, category: "attraction",
    href: "/the-grotto/",
    mapPosition: { x: 69, y: 73 }, distanceFromMelbourneKm: 295,
  },
  {
    slug: "bay-of-islands",
    title: "Bay of Islands",
    shortBlurb: "Wide stretch of sea stacks and offshore towers.",
    longBlurb: "An entire bay of limestone sea stacks and offshore towers — the same erosion as the Apostles, less famous, often empty.",
    region: "shipwreck-coast", regionOrder: 3, category: "lookout",
    href: "/bay-of-islands/",
    mapPosition: { x: 73, y: 73 }, distanceFromMelbourneKm: 305,
  },
  {
    slug: "warrnambool",
    title: "Warrnambool",
    shortBlurb: "Western end of the road. Whales June–Sept at Logans Beach.",
    longBlurb: "The official western end. Regional centre with full facilities and the Logans Beach whale nursery for southern right whales (Jun–Sep).",
    region: "shipwreck-coast", regionOrder: 3, category: "town",
    href: "/towns/warrnambool/",
    mapPosition: { x: 81, y: 73 }, distanceFromMelbourneKm: 265,
  },
  {
    slug: "port-fairy",
    title: "Port Fairy",
    shortBlurb: "Historic harbour town with bluestone cottages.",
    longBlurb: "Victoria's prettiest historic town — working harbour, 19th-century bluestone cottages, the Griffiths Island shearwater colony.",
    region: "shipwreck-coast", regionOrder: 3, category: "town",
    href: "/towns/port-fairy/",
    mapPosition: { x: 90, y: 75 }, distanceFromMelbourneKm: 295,
  },
];

export type Itinerary = {
  slug: string;
  duration: string;
  title: string;
  blurb: string;
  href: string;
  recommended?: boolean;
};

export const ITINERARIES: Itinerary[] = [
  {
    slug: "1-day",
    duration: "1 day",
    title: "The Apostles dash",
    blurb: "12-hour return from Melbourne. Fast, exhausting, hits only the highlights — but it works.",
    href: "/itineraries/1-day/",
  },
  {
    slug: "2-day",
    duration: "2 days",
    title: "The weekend escape",
    blurb: "One night in Apollo Bay or Port Campbell, both ends of the road, sunset at the Apostles.",
    href: "/itineraries/2-day/",
  },
  {
    slug: "3-day",
    duration: "3 days",
    title: "The classic loop",
    blurb: "Two nights, the full coast, koalas at Cape Otway, sunset at the Apostles, and time to actually breathe.",
    href: "/itineraries/3-day/",
    recommended: true,
  },
  {
    slug: "7-day",
    duration: "7 days",
    title: "The deep dive",
    blurb: "The Otway Fly, Tower Hill, Port Fairy, every waterfall, every secret beach. The only way to do the road justice.",
    href: "/itineraries/7-day/",
  },
];

export type FAQ = { q: string; a: string };

export const HOME_FAQS: FAQ[] = [
  {
    q: "How long is the Great Ocean Road?",
    a: "The Great Ocean Road runs 243 kilometres along Victoria's south-west coast, stretching from Torquay in the east to Allansford near Warrnambool in the west. The official scenic route covers the entire length, but most travellers extend the trip to Port Fairy (another 28 km) to take in the wider Shipwreck Coast.",
  },
  {
    q: "How many days do you need on the Great Ocean Road?",
    a: "You can do the road in one day from Melbourne, but it's a punishing 12-hour return drive that misses everything good. Two days lets you slow down at the Twelve Apostles. Three days is the sweet spot — enough time for koalas, waterfalls, a proper dinner in Apollo Bay, and the full Shipwreck Coast. Seven days lets you genuinely explore the Otways and the towns west of Port Campbell.",
  },
  {
    q: "Which direction should you drive the Great Ocean Road?",
    a: "Drive west — Torquay to Warrnambool. The lookouts and pull-offs are mostly on the ocean side, and driving westbound puts your car on the correct side to roll into them safely. You'll also hit the Twelve Apostles in late afternoon, which is the best light of the day.",
  },
  {
    q: "When is the best time to visit the Great Ocean Road?",
    a: "March to May (autumn) and September to November (spring) are the sweet spots — mild weather, fewer crowds, and the best whale-watching window in winter shoulder. Summer (December to February) has the warmest swimming weather but the most traffic, especially at the Twelve Apostles. Winter is dramatic and quiet, but plan for short days and possible storms.",
  },
  {
    q: "Can you do the Great Ocean Road in one day from Melbourne?",
    a: "Technically yes, comfortably no. A one-day return trip from Melbourne to the Twelve Apostles and back is around 600 km of driving — at least 8 hours behind the wheel, plus stops. You'll miss most of the towns and rush every photograph. If a single day is all you have, leave Melbourne at first light and accept that you're seeing the highlights, not the road.",
  },
  {
    q: "Do you need to book accommodation in advance?",
    a: "In summer, school holidays, and any long weekend — yes, book months ahead. The towns are small and demand outstrips supply quickly. In autumn and winter you can usually find something within a few days' notice, but Apollo Bay and Lorne still fill on weekends.",
  },
  {
    q: "Is the Great Ocean Road suitable for caravans and motorhomes?",
    a: "Yes, but the road is winding and narrow in sections — keep to the speed limit, use the slow-vehicle pull-offs, and avoid the stretches west of Apollo Bay during peak hour. There are excellent caravan parks at Apollo Bay, Lorne, Port Campbell, and Torquay.",
  },
  {
    q: "Are there fuel stations along the Great Ocean Road?",
    a: "Yes — Torquay, Anglesea, Lorne, Apollo Bay, Lavers Hill, Port Campbell, and Warrnambool all have fuel. Prices climb noticeably the further you get from Melbourne. Fill up at Torquay before you start, top up at Apollo Bay, and you'll have no issues.",
  },
];

// ----------------------------------------------------------------------------
// Mega-menu data (header + footer). Built for SEO: surfaces every key page
// 1 click from any other page, with descriptive anchor text.
// ----------------------------------------------------------------------------

export type MegaLink = { label: string; href: string; note?: string };
export type MegaColumn = { title: string; links: MegaLink[] };
export type MegaItem = {
  label: string;
  href: string;
  /** Short blurb shown in the panel intro. */
  blurb: string;
  /** 2–4 columns of links; render side-by-side on desktop. */
  columns: MegaColumn[];
  /** Featured CTA tile — image + label in the leftmost panel slot. */
  feature?: { label: string; href: string; image: string; alt: string };
};

export const MEGA_NAV: MegaItem[] = [
  {
    label: "Attractions",
    href: "/attractions/",
    blurb:
      "Iconic limestone stacks, hidden gorges, lighthouses and waterfalls — every named stop on the road.",
    feature: {
      label: "The Twelve Apostles guide",
      href: "/twelve-apostles/",
      image: "/images/twelve-apostles-aerial-hero.webp",
      alt: "The Twelve Apostles at sunset from above",
    },
    columns: [
      {
        title: "Surf Coast",
        links: [
          { label: "Bells Beach", href: "/bells-beach/" },
          { label: "Memorial Arch", href: "/memorial-arch/" },
          { label: "Split Point Lighthouse", href: "/split-point-lighthouse/" },
        ],
      },
      {
        title: "Otways",
        links: [
          { label: "Cape Otway Lightstation", href: "/cape-otway-lightstation/" },
          { label: "Erskine Falls", href: "/erskine-falls/" },
          { label: "Otway Fly", href: "/otway-fly/" },
          { label: "Great Otway National Park", href: "/great-otway-national-park/" },
        ],
      },
      {
        title: "Shipwreck Coast",
        links: [
          { label: "The Twelve Apostles", href: "/twelve-apostles/" },
          { label: "Loch Ard Gorge", href: "/loch-ard-gorge/" },
          { label: "Gibson Steps", href: "/gibson-steps/" },
          { label: "London Arch", href: "/london-arch/" },
          { label: "The Grotto", href: "/the-grotto/" },
          { label: "Bay of Islands", href: "/bay-of-islands/" },
        ],
      },
    ],
  },
  {
    label: "Itineraries",
    href: "/itineraries/",
    blurb:
      "Pre-built road-trip plans, sequenced east-to-west and shaped around how many days you've got.",
    feature: {
      label: "The 3-day classic",
      href: "/itineraries/3-day/",
      image: "/images/great-ocean-road-aerial-winding-coast.webp",
      alt: "Aerial view of the Great Ocean Road winding along the coast",
    },
    columns: [
      {
        title: "By duration",
        links: [
          { label: "1-day blitz", href: "/itineraries/1-day/" },
          { label: "2-day weekend", href: "/itineraries/2-day/" },
          { label: "3-day classic", href: "/itineraries/3-day/" },
          { label: "4-day relaxed", href: "/itineraries/4-day/" },
          { label: "7-day deep dive", href: "/itineraries/7-day/" },
        ],
      },
      {
        title: "By audience",
        links: [
          { label: "With kids", href: "/itineraries/with-kids/" },
          { label: "Couples", href: "/itineraries/couples/" },
          { label: "Family", href: "/itineraries/family/" },
        ],
      },
      {
        title: "Tours & guided",
        links: [
          { label: "Day tours from Melbourne", href: "/tours/from-melbourne/" },
          { label: "Helicopter tours", href: "/tours/helicopter/" },
          { label: "Day-tour comparison", href: "/tours/day-tours/" },
          { label: "All tour options", href: "/tours/" },
        ],
      },
    ],
  },
  {
    label: "Towns",
    href: "/towns/",
    blurb:
      "The ten coastal towns of the Great Ocean Road — where to stay, eat, surf and base your trip.",
    feature: {
      label: "Apollo Bay base",
      href: "/towns/apollo-bay/",
      image: "/images/apollo-bay-aerial-coastal-town.webp",
      alt: "Apollo Bay from above with curved beach and harbour",
    },
    columns: [
      {
        title: "Surf Coast",
        links: [
          { label: "Torquay", href: "/towns/torquay/" },
          { label: "Anglesea", href: "/towns/anglesea/" },
          { label: "Aireys Inlet", href: "/towns/aireys-inlet/" },
          { label: "Lorne", href: "/towns/lorne/" },
        ],
      },
      {
        title: "Otways",
        links: [
          { label: "Apollo Bay", href: "/towns/apollo-bay/" },
        ],
      },
      {
        title: "Shipwreck Coast",
        links: [
          { label: "Princetown", href: "/towns/princetown/" },
          { label: "Port Campbell", href: "/towns/port-campbell/" },
          { label: "Peterborough", href: "/towns/peterborough/" },
          { label: "Warrnambool", href: "/towns/warrnambool/" },
          { label: "Port Fairy", href: "/towns/port-fairy/" },
        ],
      },
    ],
  },
  {
    label: "Drive",
    href: "/drive/",
    blurb:
      "Direction, distance, fuel, EV charging, road conditions — the full driving brief for the 243 km route.",
    feature: {
      label: "Interactive trail map",
      href: "/map/",
      image: "/images/great-ocean-road-driving-curve.webp",
      alt: "Driving the cliff section of the Great Ocean Road",
    },
    columns: [
      {
        title: "Driving guide",
        links: [
          { label: "Drive overview", href: "/drive/" },
          { label: "Live road conditions", href: "/drive/conditions/" },
          { label: "Direction & distance", href: "/drive/" },
          { label: "Stops & lookouts", href: "/great-ocean-road-stops/" },
        ],
      },
      {
        title: "Maps & planning",
        links: [
          { label: "Interactive map", href: "/map/" },
          { label: "From Melbourne", href: "/plan/from-melbourne/" },
          { label: "How many days", href: "/plan/how-many-days/" },
          { label: "When to visit", href: "/plan/when-to-visit/" },
        ],
      },
      {
        title: "On-foot",
        links: [
          { label: "Great Ocean Walk", href: "/great-ocean-walk/" },
          { label: "Things to do", href: "/things-to-do/" },
        ],
      },
    ],
  },
  {
    label: "Wildlife",
    href: "/wildlife/",
    blurb:
      "Where and when to spot koalas, southern right whales, kangaroos and the rare Otway waterfalls.",
    feature: {
      label: "Cape Otway koalas",
      href: "/wildlife/koalas/",
      image: "/images/koala-close-up-portrait-cape-otway.webp",
      alt: "Koala portrait at Cape Otway",
    },
    columns: [
      {
        title: "Wildlife guides",
        links: [
          { label: "Wildlife hub", href: "/wildlife/" },
          { label: "Koalas", href: "/wildlife/koalas/" },
          { label: "Whales", href: "/wildlife/whales/" },
          { label: "Waterfalls", href: "/wildlife/waterfalls/" },
        ],
      },
      {
        title: "Best spots",
        links: [
          { label: "Cape Otway Lightstation", href: "/cape-otway-lightstation/" },
          { label: "Great Otway National Park", href: "/great-otway-national-park/" },
          { label: "Erskine Falls", href: "/erskine-falls/" },
        ],
      },
    ],
  },
  {
    label: "Plan",
    href: "/plan/",
    blurb:
      "Every practical answer — duration, dates, dog-friendly options, accommodation, getting there.",
    feature: {
      label: "How many days?",
      href: "/plan/how-many-days/",
      image: "/images/lorne-pier-sunrise-loutit-bay.webp",
      alt: "Sunrise over Lorne Pier on the Great Ocean Road",
    },
    columns: [
      {
        title: "Trip planning",
        links: [
          { label: "Plan hub", href: "/plan/" },
          { label: "How many days", href: "/plan/how-many-days/" },
          { label: "When to visit", href: "/plan/when-to-visit/" },
          { label: "From Melbourne", href: "/plan/from-melbourne/" },
          { label: "Dog-friendly route", href: "/plan/dog-friendly/" },
        ],
      },
      {
        title: "Accommodation",
        links: [
          { label: "Accommodation hub", href: "/accommodation/" },
          { label: "Luxury stays", href: "/accommodation/luxury/" },
          { label: "Family-friendly", href: "/accommodation/family/" },
          { label: "Pet-friendly", href: "/accommodation/pet-friendly/" },
        ],
      },
      {
        title: "Tours",
        links: [
          { label: "All tours", href: "/tours/" },
          { label: "Day tours from Melbourne", href: "/tours/from-melbourne/" },
          { label: "Helicopter tours", href: "/tours/helicopter/" },
        ],
      },
    ],
  },
];

// Footer mega — wider and SEO-rich. Aim is to surface every important page
// from the global footer so deep pages stay 1 click from anywhere on the site.
export const FOOTER_MEGA: { title: string; links: MegaLink[] }[] = [
  {
    title: "Iconic stops",
    links: [
      { label: "Twelve Apostles", href: "/twelve-apostles/" },
      { label: "Loch Ard Gorge", href: "/loch-ard-gorge/" },
      { label: "Bells Beach", href: "/bells-beach/" },
      { label: "Memorial Arch", href: "/memorial-arch/" },
      { label: "Split Point Lighthouse", href: "/split-point-lighthouse/" },
      { label: "Cape Otway Lightstation", href: "/cape-otway-lightstation/" },
      { label: "Erskine Falls", href: "/erskine-falls/" },
      { label: "Gibson Steps", href: "/gibson-steps/" },
      { label: "London Arch", href: "/london-arch/" },
      { label: "Otway Fly", href: "/otway-fly/" },
      { label: "The Grotto", href: "/the-grotto/" },
      { label: "Bay of Islands", href: "/bay-of-islands/" },
      { label: "All attractions", href: "/attractions/" },
    ],
  },
  {
    title: "Towns",
    links: [
      { label: "Torquay", href: "/towns/torquay/" },
      { label: "Anglesea", href: "/towns/anglesea/" },
      { label: "Aireys Inlet", href: "/towns/aireys-inlet/" },
      { label: "Lorne", href: "/towns/lorne/" },
      { label: "Apollo Bay", href: "/towns/apollo-bay/" },
      { label: "Princetown", href: "/towns/princetown/" },
      { label: "Port Campbell", href: "/towns/port-campbell/" },
      { label: "Peterborough", href: "/towns/peterborough/" },
      { label: "Warrnambool", href: "/towns/warrnambool/" },
      { label: "Port Fairy", href: "/towns/port-fairy/" },
      { label: "All towns", href: "/towns/" },
    ],
  },
  {
    title: "Itineraries",
    links: [
      { label: "1-day blitz", href: "/itineraries/1-day/" },
      { label: "2-day weekend", href: "/itineraries/2-day/" },
      { label: "3-day classic", href: "/itineraries/3-day/" },
      { label: "4-day relaxed", href: "/itineraries/4-day/" },
      { label: "7-day deep dive", href: "/itineraries/7-day/" },
      { label: "With kids", href: "/itineraries/with-kids/" },
      { label: "Couples", href: "/itineraries/couples/" },
      { label: "Family", href: "/itineraries/family/" },
      { label: "All itineraries", href: "/itineraries/" },
    ],
  },
  {
    title: "Plan & drive",
    links: [
      { label: "Plan hub", href: "/plan/" },
      { label: "How many days", href: "/plan/how-many-days/" },
      { label: "When to visit", href: "/plan/when-to-visit/" },
      { label: "From Melbourne", href: "/plan/from-melbourne/" },
      { label: "Dog-friendly", href: "/plan/dog-friendly/" },
      { label: "Drive guide", href: "/drive/" },
      { label: "Live conditions", href: "/drive/conditions/" },
      { label: "Interactive map", href: "/map/" },
      { label: "Every stop", href: "/great-ocean-road-stops/" },
    ],
  },
  {
    title: "Wildlife & walks",
    links: [
      { label: "Wildlife hub", href: "/wildlife/" },
      { label: "Koalas", href: "/wildlife/koalas/" },
      { label: "Whales", href: "/wildlife/whales/" },
      { label: "Waterfalls", href: "/wildlife/waterfalls/" },
      { label: "Great Ocean Walk", href: "/great-ocean-walk/" },
      { label: "Things to do", href: "/things-to-do/" },
    ],
  },
  {
    title: "Stay & tour",
    links: [
      { label: "Accommodation hub", href: "/accommodation/" },
      { label: "Luxury stays", href: "/accommodation/luxury/" },
      { label: "Family-friendly", href: "/accommodation/family/" },
      { label: "Pet-friendly stays", href: "/accommodation/pet-friendly/" },
      { label: "Tours overview", href: "/tours/" },
      { label: "Tours from Melbourne", href: "/tours/from-melbourne/" },
      { label: "Helicopter tours", href: "/tours/helicopter/" },
      { label: "Day-tour comparison", href: "/tours/day-tours/" },
    ],
  },
];

// ---------------------- SEARCH ----------------------
// A 121-page guide needs a way in that isn't the mega menu. The index is derived
// from the data above rather than hand-maintained, so a new town/stop/itinerary
// becomes searchable the moment it's added to its list.
//
// Every href is asserted against the real route table by `npm run check:links`,
// so a search result can never be a 404.

export type SearchDoc = {
  title: string;
  href: string;
  blurb: string;
  /** Facet label shown on the result and used by the filter pills. */
  group: string;
  /** Extra match terms that aren't in the title or blurb. */
  keywords?: string;
};

const SEARCH_STATIC: SearchDoc[] = [
  { title: "Great Ocean Road guide", href: "/", blurb: "Where to start: the whole road, top stops and how to plan the drive.", group: "Guide", keywords: "home homepage overview" },
  { title: "All 25+ stops along the road", href: "/great-ocean-road-stops/", blurb: "Every named stop east to west, with driving distances from Melbourne.", group: "Guide", keywords: "list every stop shipwreck coast" },
  { title: "Interactive map", href: "/map/", blurb: "The full route, towns and attractions on one map.", group: "Guide", keywords: "map route directions" },
  { title: "Things to do", href: "/things-to-do/", blurb: "Activities along the coast, sorted by the kind of day you want.", group: "Guide", keywords: "activities what to do" },
  { title: "Attractions", href: "/attractions/", blurb: "Limestone stacks, gorges, lighthouses and waterfalls.", group: "Guide" },
  { title: "Towns", href: "/towns/", blurb: "Ten coastal towns, each with food, beaches and where to stay.", group: "Guide" },
  { title: "Itineraries", href: "/itineraries/", blurb: "Sequenced day-by-day plans from one day to a full week.", group: "Guide" },
  { title: "Driving the Great Ocean Road", href: "/drive/", blurb: "Direction, timing, fuel, and the stretches that actually take longer than the map says.", group: "Drive", keywords: "driving car hire self drive" },
  { title: "Road conditions", href: "/drive/conditions/", blurb: "Closures, landslips, roadworks and what to check before you leave.", group: "Drive", keywords: "closures weather safety landslide" },
  { title: "Getting there from Melbourne", href: "/plan/from-melbourne/", blurb: "Routes out of the city, drive times and the inland-vs-coast decision.", group: "Plan", keywords: "melbourne geelong transport bus train v/line" },
  { title: "How many days do you need?", href: "/plan/how-many-days/", blurb: "What you can honestly see in one, two, three or seven days.", group: "Plan", keywords: "how long duration" },
  { title: "When to visit", href: "/plan/when-to-visit/", blurb: "Season by season — weather, crowds, whales and wildflowers.", group: "Plan", keywords: "best time season weather month" },
  { title: "Dog-friendly Great Ocean Road", href: "/plan/dog-friendly/", blurb: "Which beaches, parks and tracks allow dogs, and which don't.", group: "Plan", keywords: "dogs pets pet friendly" },
  { title: "Plan your trip", href: "/plan/", blurb: "Everything to decide before you go, in the order you need to decide it.", group: "Plan" },
  { title: "The Great Ocean Walk", href: "/great-ocean-walk/", blurb: "The 110 km coastal walk from Apollo Bay to the Twelve Apostles, day by day.", group: "Walks", keywords: "hike hiking trek multi-day walk camping" },
  { title: "Great Otway National Park", href: "/great-otway-national-park/", blurb: "Rainforest, waterfalls and the fern gullies behind the coast.", group: "Walks", keywords: "otways rainforest forest" },
  { title: "Wildlife", href: "/wildlife/", blurb: "Koalas, whales, kangaroos and where you'll reliably see them.", group: "Wildlife" },
  { title: "Koala spotting", href: "/wildlife/koalas/", blurb: "The stretches where koalas are genuinely easy to find.", group: "Wildlife", keywords: "koalas kennett river animals" },
  { title: "Whale watching", href: "/wildlife/whales/", blurb: "Southern right whales at Logans Beach and the winter season window.", group: "Wildlife", keywords: "whales warrnambool winter" },
  { title: "Waterfalls", href: "/wildlife/waterfalls/", blurb: "Erskine, Hopetoun, Triplet and the rest of the Otways falls.", group: "Wildlife", keywords: "waterfall falls erskine hopetoun triplet" },
  { title: "Accommodation", href: "/accommodation/", blurb: "Where to base yourself along the road, town by town.", group: "Stay", keywords: "hotels where to stay lodging" },
  { title: "Luxury stays", href: "/accommodation/luxury/", blurb: "High-end lodges, suites and coastal retreats.", group: "Stay", keywords: "luxury boutique upmarket" },
  { title: "Family accommodation", href: "/accommodation/family/", blurb: "Room for everyone, close to beaches and playgrounds.", group: "Stay", keywords: "family kids children" },
  { title: "Pet-friendly stays", href: "/accommodation/pet-friendly/", blurb: "Places that genuinely welcome dogs.", group: "Stay", keywords: "pet dog friendly" },
  { title: "Tours", href: "/tours/", blurb: "Guided options if you'd rather not drive.", group: "Tours" },
  { title: "Day tours", href: "/tours/day-tours/", blurb: "One-day guided runs and what they realistically fit in.", group: "Tours" },
  { title: "Tours from Melbourne", href: "/tours/from-melbourne/", blurb: "Departing the city, small-group and coach options.", group: "Tours", keywords: "melbourne coach bus" },
  { title: "Helicopter flights", href: "/tours/helicopter/", blurb: "Scenic flights over the Twelve Apostles and the Shipwreck Coast.", group: "Tours", keywords: "helicopter scenic flight aerial" },
  { title: "About this guide", href: "/about/", blurb: "Who writes this and how it stays independent.", group: "Site" },
  { title: "Contact", href: "/contact/", blurb: "Corrections, questions and tip-offs.", group: "Site" },
  { title: "Privacy", href: "/privacy/", blurb: "What we collect and what we don't.", group: "Site" },
  { title: "Bundaberg Coast, Queensland", href: "/qld/bundaberg-coast/", blurb: "A separate stretch of Australian coast we also cover.", group: "Site", keywords: "queensland bundaberg" },
];

const CLUSTER_BLURB: Record<string, string> = {
  "where-to-stay": "Where to stay in",
  "things-to-do": "Things to do in",
  restaurants: "Where to eat in",
  beaches: "Beaches in and around",
  "getting-here": "Getting to",
};

// A page's facet is a property of the page, not of whichever nav column happened
// to introduce it — inheriting mega-menu column titles ("By audience") scattered
// the itinerary pages across ad-hoc groups. Derive it from the URL instead.
const GROUP_RULES: [RegExp, string][] = [
  [/^\/itineraries\//, "Itineraries"],
  [/^\/(towns|things-to-do-near)\//, "Towns"],
  [/^\/accommodation\//, "Stay"],
  [/^\/tours\//, "Tours"],
  [/^\/wildlife\//, "Wildlife"],
  [/^\/plan\//, "Plan"],
  [/^\/drive\//, "Drive"],
  [/^\/(great-ocean-walk|great-otway-national-park)\/$/, "Walks"],
  [/^\/(about|contact|privacy|qld)\//, "Site"],
];

function groupForHref(href: string, fallback: string): string {
  for (const [re, group] of GROUP_RULES) if (re.test(href)) return group;
  return fallback;
}

function buildSearchIndex(): SearchDoc[] {
  const byHref = new Map<string, SearchDoc>();
  const add = (doc: SearchDoc) => {
    if (!doc.href.startsWith("/")) return;
    if (byHref.has(doc.href)) return;
    byHref.set(doc.href, { ...doc, group: groupForHref(doc.href, doc.group) });
  };

  SEARCH_STATIC.forEach(add);

  ATTRACTIONS.forEach((a) =>
    add({ title: a.title, href: a.href, blurb: a.blurb, group: "Attractions", keywords: a.chip })
  );

  STOPS.forEach((s) =>
    add({ title: s.title, href: s.href, blurb: s.shortBlurb, group: "Attractions", keywords: s.category })
  );

  TOWNS.forEach((t) =>
    add({
      title: t.title,
      href: t.href,
      blurb: t.blurb,
      group: "Towns",
      keywords: `town ${t.region.replace(/-/g, " ")} ${t.distanceFromMelbourneKm}km from Melbourne`,
    })
  );

  // Town sub-pages: 10 towns × 5 clusters
  TOWNS_WITH_CLUSTERS.forEach((slug) => {
    const town = TOWNS.find((t) => t.slug === slug);
    const name = town ? town.title : slug.replace(/-/g, " ");
    TOWN_CLUSTER_LINKS.forEach((c) => {
      add({
        title: `${c.label} — ${name}`,
        href: `/towns/${slug}/${c.slug}/`,
        blurb: `${CLUSTER_BLURB[c.slug] || c.label} ${name}.`,
        group: "Towns",
        keywords: `${name} ${c.slug.replace(/-/g, " ")}`,
      });
    });
    add({
      title: `Things to do near ${name}`,
      href: `/things-to-do-near/${slug}/`,
      blurb: `What's within easy reach of ${name}.`,
      group: "Towns",
      keywords: `near ${name} nearby`,
    });
  });

  ITINERARIES.forEach((i) =>
    add({ title: i.title, href: i.href, blurb: i.blurb, group: "Itineraries", keywords: i.duration })
  );

  // Anything reachable from the mega menu or mega footer that the lists above missed.
  MEGA_NAV.forEach((item) => {
    add({ title: item.label, href: item.href, blurb: item.blurb, group: "Guide" });
    if (item.feature) {
      add({ title: item.feature.label, href: item.feature.href, blurb: item.feature.alt, group: "Guide" });
    }
    item.columns.forEach((col) =>
      col.links.forEach((l) =>
        add({ title: l.label, href: l.href, blurb: l.note || `${col.title} — ${l.label}.`, group: col.title })
      )
    );
  });

  FOOTER_MEGA.forEach((group) =>
    group.links.forEach((l) =>
      add({ title: l.label, href: l.href, blurb: l.note || `${group.title} — ${l.label}.`, group: group.title })
    )
  );

  return Array.from(byHref.values()).sort((a, b) => a.title.localeCompare(b.title));
}

export const SEARCH_INDEX: SearchDoc[] = buildSearchIndex();

/**
 * Display order and human labels for the facets above. Shared by /search/ and
 * /llms.txt so the two can never disagree about how the guide is organised.
 */
export const SEARCH_GROUPS: { key: string; label: string }[] = [
  { key: "Guide", label: "Start here" },
  { key: "Attractions", label: "Attractions" },
  { key: "Towns", label: "Towns and what's nearby" },
  { key: "Itineraries", label: "Itineraries" },
  { key: "Drive", label: "Driving the road" },
  { key: "Plan", label: "Planning your trip" },
  { key: "Walks", label: "Walks and national park" },
  { key: "Wildlife", label: "Wildlife" },
  { key: "Stay", label: "Accommodation" },
  { key: "Tours", label: "Tours" },
  { key: "Site", label: "About this guide" },
];

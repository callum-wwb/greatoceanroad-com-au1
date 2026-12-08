#!/usr/bin/env node
/**
 * Validates every internal link in src/ against the real route table.
 *
 * The audit in research/ had to discover broken links with an external crawler
 * after deploy. This does the same check before deploy, offline, in ~50ms:
 *   - builds the route table from Astro's file-based routing + public/ assets
 *   - adds every `from` in netlify.toml (a redirect is a valid destination)
 *   - scans src/ for literal internal hrefs and reports anything unresolvable
 *
 * Exits non-zero on failure so it can gate a build.
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const PAGES = join(ROOT, "src", "pages");
const PUBLIC = join(ROOT, "public");

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

// ---------- route table ----------
const routes = new Set();

for (const file of walk(PAGES)) {
  const rel = relative(PAGES, file).split(sep).join("/");
  const m = rel.match(/^(.*)\.(astro|md|mdx)$/);
  if (m) {
    let route = m[1];
    if (route === "index") routes.add("/");
    else if (route.endsWith("/index")) routes.add("/" + route.slice(0, -6) + "/");
    else if (route === "404") routes.add("/404");
    else routes.add("/" + route + "/");
    continue;
  }
  // Static endpoints keep their literal filename: llms.txt.ts -> /llms.txt
  const e = rel.match(/^(.*)\.(ts|js)$/);
  if (e) routes.add("/" + e[1]);
}

// Pages served by src/pages/[...slug].astro from their JSON records.
for (const file of walk(join(ROOT, "src", "data", "pages"))) {
  if (!file.endsWith(".json")) continue;
  const { path } = JSON.parse(readFileSync(file, "utf8"));
  if (path) routes.add(path);
}

for (const file of walk(PUBLIC)) {
  routes.add("/" + relative(PUBLIC, file).split(sep).join("/"));
}

// The old sitemap URLs are served by netlify.toml redirects to /sitemap.xml,
// which src/pages/sitemap.xml.ts emits and the walker above already found.
routes.add("/sitemap-index.xml");
routes.add("/sitemap-0.xml");

// ---------- redirects count as valid destinations ----------
const toml = existsSync(join(ROOT, "netlify.toml"))
  ? readFileSync(join(ROOT, "netlify.toml"), "utf8")
  : "";
const redirects = new Set();
for (const m of toml.matchAll(/^\s*from\s*=\s*"([^"]+)"/gm)) redirects.add(m[1]);

// ---------- collect links ----------
const SRC = join(ROOT, "src");
const linkRe = /href\s*[:=]\s*"(\/[^"]*)"/g;
const problems = [];
let checked = 0;

for (const file of walk(SRC)) {
  if (!/\.(astro|ts|tsx|js|mjs|md|mdx)$/.test(file)) continue;
  const text = readFileSync(file, "utf8");
  const lines = text.split("\n");

  lines.forEach((line, i) => {
    for (const m of line.matchAll(linkRe)) {
      // Strip fragment and query — they don't affect which page is served.
      const target = m[1].split("#")[0].split("?")[0];
      if (!target || target === "/") { checked++; continue; }
      checked++;
      if (routes.has(target) || redirects.has(target)) continue;
      problems.push({
        file: relative(ROOT, file),
        line: i + 1,
        target: m[1],
      });
    }
  });
}

// ---------- report ----------
console.log(`Routes known:      ${routes.size}`);
console.log(`Redirects known:   ${redirects.size}`);
console.log(`Internal links:    ${checked}`);

if (problems.length === 0) {
  console.log("\n✓ No broken internal links.");
  process.exit(0);
}

const byTarget = new Map();
for (const p of problems) {
  if (!byTarget.has(p.target)) byTarget.set(p.target, []);
  byTarget.get(p.target).push(`${p.file}:${p.line}`);
}

console.error(
  `\n✗ ${problems.length} broken link reference(s) across ${byTarget.size} target(s):\n`
);
for (const [target, refs] of [...byTarget].sort((a, b) => b[1].length - a[1].length)) {
  console.error(`  ${target}  (${refs.length} ref${refs.length === 1 ? "" : "s"})`);
  for (const r of refs.slice(0, 4)) console.error(`      ${r}`);
  if (refs.length > 4) console.error(`      … and ${refs.length - 4} more`);
}
process.exit(1);

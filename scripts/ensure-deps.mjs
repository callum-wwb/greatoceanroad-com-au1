#!/usr/bin/env node
/**
 * Guarantees the build toolchain is installed before `astro build` runs.
 *
 * Netlify's git-driven builds install dependencies before executing
 * `build.command`, but a CLI-driven deploy (`netlify deploy --build`) executes
 * the command in the working directory as it finds it. If that directory has no
 * `node_modules` — which is what happens when an earlier install was skipped or
 * failed — `npm run build` dies with `sh: 1: astro: not found` (exit 127)
 * before Astro can report anything useful.
 *
 * So: check for the two packages the build actually shells out to, and restore
 * them from package-lock.json if either is absent. When dependencies are
 * already installed this costs two stat() calls and installs nothing.
 */
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = new URL("..", import.meta.url);

/** Packages `astro build` cannot run without: the CLI itself and the PostCSS plugin. */
const REQUIRED = ["astro/package.json", "tailwindcss/package.json"];

const missing = REQUIRED.filter(
  (entry) => !existsSync(new URL(`node_modules/${entry}`, ROOT)),
);

if (missing.length === 0) process.exit(0);

console.log(
  `Build dependencies are not installed (${missing
    .map((entry) => entry.split("/")[0])
    .join(", ")} missing) — installing from package-lock.json.`,
);

// `--include=dev` because tailwindcss, postcss and autoprefixer are
// devDependencies and the CSS pipeline needs all three at build time.
execFileSync(
  process.platform === "win32" ? "npm.cmd" : "npm",
  ["ci", "--include=dev", "--no-audit", "--no-fund"],
  { cwd: fileURLToPath(ROOT), stdio: "inherit" },
);

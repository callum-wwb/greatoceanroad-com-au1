/**
 * Netlify Image CDN helpers.
 *
 * The previous build served every image at full size straight from `/images/`:
 * a 320x240 mega-menu thumbnail downloaded the same 1344x768 hero file the page
 * body used, and the illustrated map shipped 3.0MB to a 900px-wide slot. These
 * helpers route images through Netlify's Image CDN so each slot gets a file
 * sized for it, with a `srcset` for higher-density and wider viewports.
 *
 * Transformation happens at the edge on first request and is cached, so there
 * is no build-time image pipeline to maintain.
 */

/** Widths offered in a `srcset`, trimmed to those below the source width. */
const DEFAULT_WIDTHS = [320, 480, 640, 768, 1024, 1280, 1600, 1920];

export type Fit = 'cover' | 'contain' | 'fill';

export interface CdnOptions {
  width: number;
  height?: number;
  fit?: Fit;
  quality?: number;
  format?: 'webp' | 'avif' | 'jpg' | 'png';
}

/** True for paths the Image CDN can transform (local raster files only). */
export function isTransformable(src: string): boolean {
  return src.startsWith('/') && !src.endsWith('.svg') && !src.startsWith('/.netlify/');
}

export function cdnUrl(src: string, options: CdnOptions): string {
  if (!isTransformable(src)) return src;
  const params = new URLSearchParams({ url: src, w: String(Math.round(options.width)) });
  if (options.height) params.set('h', String(Math.round(options.height)));
  if (options.fit) params.set('fit', options.fit);
  params.set('fm', options.format ?? 'webp');
  params.set('q', String(options.quality ?? 72));
  return `/.netlify/images?${params.toString()}`;
}

/**
 * Build a `srcset` for a slot of `displayWidth` CSS pixels.
 *
 * `sourceWidth` caps the candidates so the CDN is never asked to upscale, which
 * would cost bytes for no visible gain.
 */
export function cdnSrcset(
  src: string,
  displayWidth: number,
  options: { aspect?: number; fit?: Fit; quality?: number; sourceWidth?: number } = {},
): string {
  if (!isTransformable(src)) return '';
  const ceiling = options.sourceWidth ?? Number.POSITIVE_INFINITY;
  const widths = DEFAULT_WIDTHS.filter(
    (w) => w <= Math.min(displayWidth * 2, ceiling),
  );
  // Always offer at least the display width itself.
  if (!widths.includes(displayWidth) && displayWidth <= ceiling) widths.push(displayWidth);
  return [...new Set(widths)]
    .sort((a, b) => a - b)
    .map((w) => {
      const height = options.aspect ? Math.round(w / options.aspect) : undefined;
      return `${cdnUrl(src, { width: w, height, fit: options.fit, quality: options.quality })} ${w}w`;
    })
    .join(', ');
}

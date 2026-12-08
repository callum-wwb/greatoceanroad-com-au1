/**
 * Design tokens recovered from the stylesheet the previous deploy shipped
 * (`/_assets/about.BlweuPJI.css`, the single stylesheet all 121 pages linked),
 * so the rebuilt source renders as the site did. Three deliberate departures,
 * each noted inline:
 *
 * 1. `cliff-500` is darkened. It was `#a57028`, a 4.24:1 ratio on white — below
 *    the 4.5:1 WCAG AA threshold for normal text — and it was the colour of
 *    1,812 text spans, every link hover state, and the `.eyebrow` label.
 * 2. Shades that the previous build's markup used but its stylesheet never
 *    compiled are defined here. `ring-cliff-300` (301 uses), `bg-cliff-100`
 *    (250), `divide-surf` (115) and `hover:bg-ocean-600` (88) were dead
 *    classes: the hover states and dividers they describe simply did not
 *    render. Filling the ramp makes the intended design appear.
 * 3. `shadow-elev` is defined. The markup referenced it 100+ times; the
 *    stylesheet only had `shadow-card` and `shadow-lift`.
 *
 * The ends of each ramp (`ocean-50`, `wave-300`, `cliff-700`, `otway-600`) are
 * kept so the palette stays complete for pages written against it.
 */

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue,json}',
    './public/**/*.html',
  ],
  theme: {
    screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px' },
    extend: {
      colors: {
        ocean: {
          50: '#e5f0f4',
          100: '#c7dde5',
          200: '#9dc3cf',
          300: '#6fa5b5',
          // 400-600 were referenced by the markup but absent from the compiled
          // stylesheet, so `hover:bg-ocean-600` on the dark related-links cards
          // did nothing. Interpolated along the existing 300 -> 700 ramp.
          400: '#3f7d92',
          500: '#215f74',
          600: '#124b60',
          700: '#0b3b4f',
          800: '#072b3b',
          900: '#041c26',
          DEFAULT: '#0b3b4f',
        },
        cliff: {
          50: '#fbf3e5',
          100: '#f5e4c5', // was never compiled; 250 hover states depended on it
          200: '#edc889',
          300: '#e1ac55',
          400: '#c68b3c',
          // Was #a57028 (4.24:1 on white, 3.60:1 on sand). #8a5c1f gives 5.78:1
          // and 4.91:1, clearing AA for body text on both surfaces, and 5.78:1
          // for white text on it as a button or badge background.
          500: '#8a5c1f',
          600: '#83571d', // 6.28:1 on white; unchanged
          700: '#5f3f15',
          DEFAULT: '#c68b3c',
        },
        wave: {
          50: '#e8f4f6',
          100: '#c4e3e8',
          200: '#8bc8d2',
          300: '#56acbb',
          500: '#1f6e7a',
          600: '#15555f',
          DEFAULT: '#2a8c9a',
        },
        otway: {
          400: '#3a6b57',
          500: '#1f4232',
          600: '#142e22',
          DEFAULT: '#1f4232',
        },
        sand: '#f4ecd8',
        kelp: '#1a1f22',
        mist: '#5a6470',
        foam: '#ffffff',
        surf: '#e2dac6',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // `font-body` is the same stack under the name the page templates use.
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
      },
      fontSize: {
        small: ['.938rem', { lineHeight: '1.55' }],
        body: ['1.063rem', { lineHeight: '1.7' }],
        h5: ['clamp(1.25rem,1.15rem + .4vw,1.563rem)', { lineHeight: '1.35' }],
        h4: ['clamp(1.563rem,1.4rem + .7vw,1.953rem)', { lineHeight: '1.3' }],
        h3: ['clamp(1.953rem,1.7rem + 1vw,2.441rem)', { lineHeight: '1.2' }],
        h2: ['clamp(2.441rem,2rem + 1.8vw,3.815rem)', { lineHeight: '1.1' }],
        h1: ['clamp(3.052rem,2.4rem + 2.6vw,4.768rem)', { lineHeight: '1.05' }],
      },
      maxWidth: { content: '1280px', narrow: '48rem', prose: '70ch' },
      boxShadow: {
        card: '0 1px 2px rgba(11, 59, 79, .05), 0 4px 16px rgba(11, 59, 79, .08)',
        lift: '0 4px 12px rgba(11, 59, 79, .1), 0 16px 40px rgba(11, 59, 79, .12)',
        // Referenced throughout the recovered markup but never compiled.
        elev: '0 8px 24px rgba(11, 59, 79, .12), 0 24px 64px rgba(11, 59, 79, .16)',
      },
      transitionDuration: {
        DEFAULT: '200ms',
      },
    },
  },
  plugins: [],
};

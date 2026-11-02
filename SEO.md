# Technical SEO and deployment

## Architecture and URL inventory

This is a React 19 / TypeScript / Vite static site on Netlify. It has no page router. The only public indexable page is `https://umbrella.com.uz/`. About, Services (`#projects`), Process, Stack, and Contact are sections of that page, not separate pages. There are no private application routes in this checkout.

`public/sitemap.xml` intentionally lists only the homepage. A static sitemap is sufficient for this inventory; it is copied to `dist/` and validated on every build. No invented dates, section anchors, redirects, or 404 pages are included. Add URLs only when real public pages are implemented, with their own metadata and build output. `public/robots.txt` allows crawling and declares the absolute sitemap URL. It does not enumerate internal paths or block resources needed to render the site. Future private endpoints require server authentication, not robots rules.

## Implementation

- Homepage title, service-focused description, one canonical URL, explicit index/follow, Open Graph, and Twitter summary metadata are in `index.html`. The error page has its own title/description and `noindex, follow`; it has no homepage canonical.
- Sharing uses the existing 280×280 PNG logo (39,845 bytes), replacing the 1,393,326-byte original in social and Organization metadata. The square image matches the Twitter summary format. Existing favicon and visible branding are retained. Image dimensions and descriptions are validated.
- Organization JSON-LD uses only the published name, website, email, logo, and service description. Removed an unsupported alternate name and the personal Telegram contact profile from `sameAs`. No address, legal status, ratings, founding date, or customer claims are invented.
- `src/entry-server.tsx` renders the existing React app at build time. `scripts/prerender.mjs` inserts it into production HTML after the client and server bundles are built. `src/main.tsx` hydrates that content in production and renders normally in development. Publish only `dist/`, not the temporary `dist-ssr/` bundle. No new dependencies are required.
- Important service copy, contact details, links, and headings are present in the initial HTML. Reveal content is visible by default and becomes animated only after JavaScript attaches observers. Existing hero, terminal, marquee, and navigation animations remain. One H1, section H2s, and item H3s form the heading hierarchy. Both rendered images have meaningful alt text and explicit dimensions.
- Copy names custom software, web development, mobile apps, backend development, and Telegram services naturally. AI augmentation describes the internal human-led workflow; no AI agent or model development service is advertised.
- The hero logo has high fetch priority, allowing React to emit a resource preload. Existing responsive layout, image sizing, reduced-motion support, reserved typewriter space, font preconnections, and `display=swap` are retained. Hashed `/assets/` files receive immutable caching on Netlify.
- The Netlify registration form stays outside the hydrated tree. The interactive form retains the same name, fields, encoded POST endpoint, validation, and feedback, without a duplicate build-time detection attribute that could cause Netlify to rewrite React markup.

## Hosting and manual checks

`netlify.toml` selects Node 24, runs `npm run build`, publishes `dist`, adds permanent canonical-origin and `/index.html` redirects, and returns actual 404 responses for unknown routes. It deliberately has no SPA catch-all rewrite. Existing files remain accessible; `404.html` also sends `X-Robots-Tag: noindex`.

Live checks on 2 November 2026 confirmed Netlify hosting: HTTPS non-www returned 200; HTTP non-www and HTTPS www returned 301 to the canonical origin. HTTP www redirected to HTTPS www, then to non-www. HTTPS responses included HSTS. The explicit rules reinforce canonical routing; Netlify's edge-level HTTPS handling may still produce two hops for HTTP www.

After deploying this checkout:

1. In Netlify domain settings, retain `umbrella.com.uz` as the primary domain, attach `www.umbrella.com.uz`, point both DNS records to this site, and confirm a valid TLS certificate covers both names. Keep HTTPS enforcement enabled. On another host, translate `netlify.toml` redirects, caching, and 404 behavior into that host's configuration.
2. Fetch all four origin variants with redirects enabled and confirm they end at `https://umbrella.com.uz/`. Confirm `/index.html` redirects to `/` and a random nonexistent path returns HTTP 404 rather than the homepage with 200. The local Vite preview does not execute Netlify routing or headers.
3. Confirm `/`, `/robots.txt`, `/sitemap.xml`, `/favicon.png`, and `/logo-display.png` return 200. Check production response headers for unexpected `X-Robots-Tag: noindex`; only errors should be excluded. Check source HTML for the rendered services and single canonical.
4. Keep preview/staging domains access-controlled or excluded from indexing through hosting settings; do not add a production-wide noindex header. Configure any public Netlify site alias to redirect to the primary domain. Do not guess an alias in source configuration.
5. Verify Netlify detects the `contact` form and test delivery using an authorized test inquiry. No production inquiry was sent during implementation.
6. Run mobile PageSpeed Insights/Lighthouse after deployment and monitor Search Console Core Web Vitals. External Google Fonts, delayed hero entrance animations, and continuous decorative effects remain potential LCP/rendering costs; no new design or animation changes were introduced. Field LCP, INP, and CLS require real traffic and cannot be certified from bundle sizes or local checks.

## Validation

Use existing dependencies with Node 24:

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

The build always prerenders first, then runs six production SEO tests. They validate canonical/metadata uniqueness, indexability, initial content and headings, image attributes and file dimensions, Organization JSON-LD, sitemap/robots, form registration, linked build assets, and error/routing configuration. `npm test` also runs the ten existing typing and contact behavior tests. On a clean checkout without `dist`, production checks are skipped by `npm test` and must be run through `npm run build`.

The existing Browserslist dataset emits an age warning; refreshing it is dependency maintenance. Dependencies and lockfile were not changed by this setup. Local checks do not replace production DNS/TLS/header, Netlify form-processing, schema-validator, and field-performance checks.

Implementation verification on 2 November 2026: lint, typecheck, production build, all 16 tests, and `git diff --check` passed. Browser preview loaded both images and one H1 without console errors or hydration warnings, including after reloading the final build. Widths 320, 390, 768, and 1440 pixels had no document-level horizontal overflow; mobile navigation opened, followed the Services anchor, closed, and revealed service content. The mobile hero was visually inspected. Production client assets are 219.96 kB JavaScript (68.51 kB gzip) and 23.26 kB CSS (6.36 kB gzip); build-time rendering adds approximately 37 kB of uncompressed HTML content. No Lighthouse score or field Core Web Vitals result is claimed.

## Google Search Console

1. Open [Google Search Console](https://search.google.com/search-console). Add a **Domain** property for `umbrella.com.uz` (without scheme or path).
2. Copy Google's exact DNS TXT verification value into the authoritative DNS zone. Wait for propagation, then select **Verify**. Keep the TXT record after verification. No placeholder verification token has been inserted into the website. If DNS access is unavailable, add a URL-prefix property for `https://umbrella.com.uz/` and use Google's actual HTML verification tag in `index.html` or its verification file in `public/`, then rebuild and deploy. See [Google's verification guide](https://support.google.com/webmasters/answer/9008080).
3. After the production sitemap returns 200, open **Sitemaps**, submit `https://umbrella.com.uz/sitemap.xml`, and check that its status becomes **Success**. See [Google's sitemap submission guide](https://support.google.com/webmasters/answer/7451001).
4. Inspect `https://umbrella.com.uz/` with **URL Inspection → Test live URL**. Confirm successful fetch, indexing allowed, visible services in rendered HTML, and the declared canonical. Request indexing after deployment, then monitor indexing, canonical selection, and Core Web Vitals. Submission does not guarantee indexing or rankings.

References: [Google JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [Netlify redirect options](https://docs.netlify.com/manage/routing/redirects/redirect-options/).

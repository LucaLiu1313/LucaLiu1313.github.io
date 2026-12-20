# Portfolio traffic

The footer shows three aggregate totals since activation: approximate unique
browser visitors (local storage marker), page views, and distinct countries
or regions inferred by Cloudflare. No visitor IP addresses or per-visitor
identifiers are written to D1. The figures are approximate; clearing storage,
private browsing, bots and blocked analytics can affect counts.

Opening index.html locally (including file:// or localhost) shows dashes
without contacting the statistics service. On the public site the counters
show dashes until a real response is available. The world map uses the returned
unique region codes to shade visited areas and marks small regions with dots.
Geometry: Natural Earth 1:50m map units (public domain), Equal Earth projection.
Add ?stats-preview=1 to the live page URL to view real statistics without
counting a visit. Browsers that enable Global
Privacy Control or Do Not Track are excluded.

## Activate

Requires a Cloudflare account with Workers and D1 access, Node.js, and npm.
From the repository root, run:

    cd _stats
    npx wrangler@4 login
    npx wrangler@4 deploy
    npx wrangler@4 d1 execute luca-page-stats --remote --file=schema.sql

The first deploy automatically provisions the D1 binding. Copy the HTTPS
workers.dev address printed by Wrangler into the `const endpoint = ''`
setting near the bottom of index.html. Do not include a trailing slash.
Commit and publish index.html to GitHub Pages once the service is ready.

The worker only accepts counting requests from the portfolio origin, but
origin checks alone cannot prevent spoofed traffic. Exact human visitor counts
are not guaranteed. No historic traffic is estimated or backfilled.

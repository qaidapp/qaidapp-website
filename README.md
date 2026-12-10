# qaidapp.com

The QaidApp website, in Arabic (root) and English (/en/).

- `src/ar.html`, `src/en.html`: the pages; each starts with a line `<!-- page: name | title: … | description: … -->`
- `src/assets/site.css`, `src/assets/site.js`: style and the mobile menu
- `src/images.json`: the logo, favicon and touch icon as base64
- `build.mjs`: wraps each page in the shared header and footer and writes `./public` with a sitemap
- `wrangler.jsonc`: the Cloudflare Worker `qaidapp` serving `./public` on qaidapp.com

Build: `node build.mjs` · Deploy: `npx wrangler deploy`

Brand: petrol #164E63 (about 55%), orange #FF5F00 (about 25%), metal grey #A8B2BA (about 20%).

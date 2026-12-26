# Portfolio

A portfolio that opens as a folded letter: it unfolds into an about page and project cards with video previews.

Built with Next.js, React, TypeScript, Tailwind CSS and Motion.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

| Variable | Purpose |
|---|---|
| `CONTACT_PHONE` | Phone number shown in the header (North American, optional) |
| `CONTACT_EMAIL` | Email shown in the header (optional) |
| `NEXT_PUBLIC_SITE_URL` | Public URL, used for the sitemap and social previews |

The values are read at build time, so redeploy after changing them.

## Content

- Text and links: `src/content/`
- Project media: `public/projects/<slug>/` (`poster.jpg`, `preview.mp4`, `preview.webm`)

## Checks

```bash
npm run lint
npm run typecheck
npm test
npx playwright install   # once
npm run test:e2e
```

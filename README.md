# Anubhav Yadav’s portfolio

A frontend-only Next.js App Router portfolio with an editorial layout, typed local content, and a static export.

## Run locally

Use Node.js 20.9 or later. The preview command uses Python.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm run build
npm run preview
```

Open [localhost:3000](http://localhost:3000). For production, serve `out/` from the site root with directory indexes and `404.html` as the host fallback. Next.js generates `robots.txt` and `sitemap.xml` from the canonical origin in `src/content/site.ts`. The canonical origin is `https://anubhav-yadav-portfolio-seven.vercel.app/`. Vercel preview builds and builds with `SEO_NOINDEX=1` are excluded from indexing.

The rebuild carries over the original search titles, descriptions, and Search Console verification file. `vercel.json` maps old HTML URLs to the corresponding new pages with permanent redirects. The static export also includes legacy HTML redirect pages for other static hosts.

## Edit portfolio content

Update the records in `src/content/restored/` and `src/content/portfolio.ts`. Article metadata and bodies are separate. Add the metadata record and its matching local HTML fragment to publish a new article. Imported markup excludes event handlers, scripts and analytics. Browser-only article widgets live under `public/article-widgets/`.

To reimport or verify against the first-party source, install BeautifulSoup 4 in your Python environment and run:

```powershell
python scripts/import-original.py "E:/Portfolio Website"
npm run build
python scripts/verify-restoration.py "E:/Portfolio Website"
```

The import replaces generated content records and article fragments. It uses the TypeScript parser to read original JavaScript data literals without executing the original application. The export check validates assets, internal anchors and legacy URL mappings.

## Design and dependencies

- `src/app/redesign.css` defines the layout, theme tokens, route transitions, and reduced-motion styles.
- `src/components/motion/` coordinates text entrances, viewport reveals, counters, scroll progress, pointer depth and magnetic actions. Motion for React loads layout and gesture features through `LazyMotion`. Native browser scrolling handles anchors and wheel, keyboard, and touch input.
- `src/components/filter.tsx`, `article-body.tsx`, `service-quiz.tsx`, `contact-form.tsx`, and `credential-preview.tsx` provide progressive client interactions.
- ESLint and Next.js’s lint configuration are development dependencies. Motion for React handles interaction feedback and shared layouts. React View Transitions handle route and project-detail transitions.

The [content audit](CONTENT_AUDIT.md) records source locations and pre-redesign gaps. The [restoration report](RESTORATION_REPORT.md) tracks what was rebuilt, unavailable assets, link checks, and pending integrations. [MIGRATION.md](MIGRATION.md) is the historical ledger from the original archive-only pass.

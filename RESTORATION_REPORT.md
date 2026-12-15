# Content restoration verification

The primary source is the original checkout at `E:/Portfolio Website`. The original live pages returned HTTP 200 and the visible project and article counts matched the checkout. The local checkout supplies the verbatim content because it also includes the résumé and browser widget source. The reference site supplied design and interaction patterns.

| Category | Original count | Migrated count | Missing | Status |
|---|---:|---:|---:|---|
| Projects | 12 listings and 12 case studies | 12 listings and 12 case studies | 0 records. 12 original screenshots | Records restored |
| Blog articles | 9 | 9 | 0 bodies | Bodies, dates, code, diagrams, covers, and local article URLs restored |
| Certifications | 8 published records across qualifications and README | 8 | 0 records. Eighth credential URL and source certificate media unavailable | Records restored |
| Achievements | 6 cards | 6 | 0 records. 6 original image files | Records restored |
| Skills | 8 core skills, 13 homepage tools and 4 categorized groups | 8 core skills, 13 homepage tools and 4 categorized groups | 0 groups | Also restored the About competencies |
| Education | 3 | 3 | 0 | Dates, scores and descriptions restored |
| Experience | 1 | 1 | 0 | Internship dates and responsibilities restored |
| Other content | 1 résumé, 3 services, 9 pricing plans, 6 FAQs, a service quiz, a contact form, and an assistant | Same record and form counts, plus a local portfolio guide | Live contact submission and Gemini assistant behavior | Frontend restored, integrations pending |

## Assets and external destinations

- All 18 project and achievement image paths returned HTTP 404 on the live site and were absent from the original checkout and its Git history. The old ZIP contains HTML error pages at the three featured project image paths. The project pages use CSS artwork. Award and certification cards use the original credential destinations where present.
- The original student-performance case study points to a repository that returns 404. Its listing points to a working repository, which the new site uses for both views. The original URLs remain in the data. The Victor AI case study remains available and its repository is marked unavailable.
- The other ten distinct original GitHub project destinations, the CLAT demo, five credential-issuer URLs, and three Drive links responded successfully in HTTP checks. A successful Drive response verifies the link loads, without establishing access to its file content. Udemy blocked two certificate checks with HTTP 403 and the original LinkedIn URL blocked scripted verification. The original URLs are retained.
- Five blog posts use source Unsplash cover URLs. Four articles use local first-party covers. The source résumé is copied byte for byte at the original path.
- The static copy preserves source claims and article publication dates. The old proof counters are source claims and their values may differ from the number of records in the archive.

## Frontend and pending services

The local guide provides navigation to verified portfolio content. The contact form validates fields and creates an email draft in the visitor's mail client. The original Formspree submission, Gemini assistant API, backend conversation history, analytics and tracking are outside the frontend release.

## Implementation files

| Area | Files |
|---|---|
| Source import and checks | `scripts/import-original.py`, `scripts/verify-restoration.py`, `scripts/check-export.mjs`, `src/content/restored.ts` and `src/content/restored/` |
| Design and motion | `src/app/redesign.css`, shared layout, `src/components/motion/`, and existing portfolio components |
| Restored interactions | Collection filters, article body and browser widget modules, service quiz, contact form, credential preview, and portfolio guide |
| Routes and assets | Updated project, blog, about, qualifications, achievements, services and contact routes. Local author portrait, article covers, résumé and manifest |
| Dependencies | Development-only ESLint and Next.js lint configuration. CSS, React and browser APIs provide the motion effects |

## Verification

- The content comparison checks project names and original card summaries, nine article bodies including code blocks and diagrams, education and internship text, certification names, six achievement cards, and the exact résumé bytes.
- Chrome viewport testing covered 360, 390, 768, 1024, 1280, 1440, and 1920 pixels across eight major routes. It also checked all 21 project and article detail routes, theme persistence, Escape and focus restoration, browser back, collection filters, the article widgets, the service quiz, email draft preparation, and legacy redirects with hashes.
- A normal-motion Chrome check verified the masked name, pointer-responsive actions, smooth work anchor, scroll progress, project parallax, and timeline progress.
- Production build, ESLint, and strict TypeScript checks passed. The export verified local links and assets across 47 HTML files, including 16 legacy paths.

### Lighthouse mobile lab results

Measured against the local static export with Lighthouse 12.8.2 in headless Chrome, using simulated mobile throttling.

| Route | Performance | Accessibility | Best practices | LCP | CLS | Total blocking time |
|---|---:|---:|---:|---:|---:|---:|
| Home | 62 | 100 | 100 | 5.3 s | 0 | 690 ms |
| Projects | 81 | 100 | 100 | 3.6 s | 0 | 350 ms |
| Local RAG article | 59 | 100 | 100 | 4.3 s | 0 | 1,250 ms |

The sampled pages reached 100 in the automated accessibility scans. The mobile performance scores remain below the target of 90. These are local lab results. Field INP and real hosting performance remain unmeasured. Crawl blocking reduced the SEO score of the preview used for this test to 66. The production SEO configuration now defaults to the original Vercel origin.

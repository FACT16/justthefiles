# Just the Files

**Search declassified and publicly released U.S. government documents — and read the originals.**

**Live: https://fact16.github.io/justthefiles/**

A research tool that puts primary-source government records in one fast, searchable place,
with every result linked back to its original source. *Google Scholar meets the National
Archives.* Excerpts are extracted verbatim from each document's own text — a record whose
text can't be extracted shows its metadata and source link, never substitute prose — so a
result cannot misstate its source.

> Status: **early public build.** The full product runs statically (every document and
> topic page pre-rendered; search in the browser) over a growing corpus of real records
> pulled from government sources. The data layer is a typed seam that the FastAPI +
> Postgres backend will slot into in Phase 2 without UI changes.

---

## Run it

The app lives in `apps/web` (Next.js 16, React 19, Tailwind v4).

```sh
cd apps/web
npm install      # first time only
npm run dev      # http://localhost:3000
```

---

## Loading real documents (no backend)

`scripts/ingest.mjs` pulls real U.S. government records from public sources into
`lib/generated-documents.json`, which is merged with the curated records in `lib/data.ts`.

```sh
cd apps/web
npm run ingest                              # Federal Register + GovInfo (official U.S. gov sources)
DATA_GOV_API_KEY=your_key npm run ingest    # higher GovInfo limits (free key: api.data.gov/signup)
NARA_API_KEY=your_key  npm run ingest       # also pull the National Archives Catalog (separate free NARA key)
```

**Official U.S. government sources only** — every record comes from a government publisher
of the document itself, not a third-party aggregator or user-upload host:

- **war.gov/UFO — PURSUE** (Department of War) — the UAP disclosure portal launched
  May 8, 2026; declassified documents, videos, audio, and images posted in tranches.
  No API exists, so the ingester watches the public listing page itself and extracts
  every hosted file link. Keyless.
- **Federal Register** (federalregister.gov) — the official daily journal; executive
  orders, proclamations, and presidential memoranda. Keyless.
- **GovInfo** (U.S. Government Publishing Office) — congressional hearings and reports and
  other published records. Uses `api.data.gov` (`DEMO_KEY` by default; set
  `DATA_GOV_API_KEY` — a free key — for real volume, since `DEMO_KEY` is heavily throttled).
- **NARA Catalog** (National Archives) — only when `NARA_API_KEY` is set. With the key,
  the ingester also pulls the **UAP Records Collection (Record Group 615)** — the
  records every agency must transfer to NARA under the 2024 NDAA — directly by record
  group, so rolling transfers are captured even when titles don't match topic keywords.
- **Library of Congress** (loc.gov, keyless) — digitized imagery for the photo galleries
  (`scripts/images.mjs`); images are hotlinked from LOC and every caption links to the
  original catalog record.

- **archives.gov release tables** — the individual JFK, RFK, and MLK files NARA has
  released, one entry per file (`scripts/release-lists.mjs`). Titles, senders, and dates
  for the 2017–2023 JFK releases come from NARA's own spreadsheets
  (`scripts/import-jfk-metadata.py`, run once). Keyless.

Each run records per-source results in `lib/generated-ingest-report.json` and prints them
in the workflow's run summary. Every record keeps the date it was first seen (`addedAt`),
which drives the **/new** page and the RSS feed.

**Search** runs in the browser over a compact index that `app/data/*` emits at build time:
records first, then the release files, then extracted text. Client components must not
import `lib/api` or `lib/data`, which hold the full corpus. Document pages are linked with
`components/doc-link`, so `scripts/prune-export.mjs` can drop their navigation payloads;
GitHub Pages caps a published site at 1 GB.

Every record carries real metadata, the people/organizations it names (powers
co-occurrence search), and a working link to the original. Body text is
**extraction-or-nothing** (`scripts/enrich.mjs`, `scripts/extract-curated.mjs`, shared
machinery in `scripts/text-extract.mjs`): descriptions and excerpts are taken verbatim
from the document's own text — from the HTML rendition or, failing that, the PDF
rendition with real page numbers — and a record with no extractable text renders
metadata plus the source link. `scripts/audit-links.mjs` re-verifies every source link
on each run.

The whole pipeline runs on a schedule (`.github/workflows/ingest.yml`, every 6 hours),
so a new government drop — a war.gov/UFO tranche, an executive order, a committee
report — is cataloged and live on the site within hours of publication.

---

## How it's built

```
justthefiles/
  apps/
    web/                     # Next.js App Router frontend
      app/
        page.tsx             # home: search, stats, topics, recent releases
        search/page.tsx      # faceted search results (agency / topic / year)
        documents/[id]/      # document viewer + provenance panel
        topics/[slug]/       # SSG topic pages (the SEO surface)
        about/page.tsx       # method & principles
      components/            # search bar, result card, provenance panel, timeline, …
      lib/
        types.ts             # domain model (backend-agnostic contract)
        data.ts              # curated landmark records (metadata; no authored body text)
        search.ts            # pure scoring + snippet highlighting
        api.ts               # THE SEAM — async data accessors; becomes fetch() in Phase 2
```

### The seam

Every component reads data through `lib/api.ts` (`searchDocuments`, `getDocument`,
`getCollection`, …). Today those functions run over the in-memory fixtures in `lib/data.ts`.
In Phase 2 each body is replaced with a `fetch()` to the FastAPI backend — the signatures
and return shapes stay identical, so the UI does not change.

### Integrity rules

Document **metadata** (titles, agencies, dates, classification, source URLs) reflects real,
publicly released records. Document **body text** is extraction-or-nothing: every excerpt
is taken verbatim from the source document (curated records included, via
`scripts/extract-curated.mjs`), page numbers are shown only when they are real page
boundaries, and a record whose text cannot be extracted shows metadata and the source
link. Nothing is presented as a quote that isn't one.

---

## Deployment

Every push to `main` builds a static export (`next build` with `output: "export"` —
~340 pre-rendered pages) and deploys it to **GitHub Pages** via
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). No servers, no cost.
When the Phase 2 backend ships, the same UI deploys to a Node host and `lib/api.ts`
points at the API instead of the bundled corpus.

---

## What works now

- Cross-source search with field-weighted ranking, snippet highlighting, and facets
- Document viewer with verbatim excerpts (real page anchors where pagination is known),
  a provenance panel, and clickable entities (cross-document search)
- Topic pages with factual overviews, a releasing-authority provenance note, and a
  citable timeline
- A /sources page auditing every monitored release channel and its last check
- Plain, fast, utilitarian UI — built to read like a government catalog, not a SaaS app

## Roadmap

2. **Backend + local Postgres** — FastAPI, pgvector, real ingestion (Epstein + UAP first),
   hybrid full-text + semantic search behind the same `lib/api.ts` seam.
3. **Topic pages + provenance at scale** · 4. **Entities, timelines, cross-agency** ·
   5. **Investigation workspaces** · 6. **Feed of new releases** · 7. **Scale (Oracle Always Free + Meilisearch).**

See the planning doc for the full technical plan.

---

Just the Files is an independent research tool and is not affiliated with, or endorsed by, any
government agency. All referenced documents are public records.

"use client";

// The site is statically exported (no server), so /search is a static shell: this
// component reads the query string and searches the index in the browser.

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { agencyShort } from "@/components/agency-badge";
import { ConnectionPanel } from "@/components/connection-panel";
import { ResultCard } from "@/components/result-card";
import { SearchBar } from "@/components/search-bar";
import { indexStore, search, type Facet, type Sort } from "@/lib/client-search";
import { COLLECTIONS } from "@/lib/collections";
import { findEntitiesInQuery } from "@/lib/entities";
import { buildSnippet } from "@/lib/search";

const PAGE_SIZE = 20;

// Inlined at build; "/justthefiles" on GitHub Pages. Needed for the raw <form>
// fallback, which — unlike next/link — does not get basePath applied.
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const SORTS: { value: Sort; label: string }[] = [
  { value: "relevance", label: "Best match" },
  { value: "newest", label: "Newest" },
  { value: "added", label: "Recently added" },
];

type Params = Partial<Record<"q" | "agency" | "topic" | "kind" | "from" | "to" | "sort", string>>;

function buildHref(params: Params): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
  const s = sp.toString();
  return s ? `/search?${s}` : "/search";
}

const topicTitle = (slug: string) => COLLECTIONS.find((c) => c.slug === slug)?.title ?? slug;

function FacetList({
  title,
  facets,
  selected,
  label,
  href,
}: {
  title: string;
  facets: Facet[];
  selected?: string;
  label: (value: string) => string;
  href: (value: string | undefined) => string;
}) {
  const [all, setAll] = useState(false);
  if (facets.length === 0) return null;
  const shown = all ? facets : facets.filter((f, i) => i < 8 || f.value === selected);
  return (
    <div>
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">{title}</div>
      <ul className="space-y-1">
        {shown.map((f) => {
          const active = selected === f.value;
          return (
            <li key={f.value} className="flex items-baseline justify-between gap-2">
              <Link
                href={href(active ? undefined : f.value)}
                className={active ? "font-medium text-ink hover:no-underline" : ""}
              >
                {active ? "✓ " : ""}
                {label(f.value)}
              </Link>
              <span className="tabular-nums text-faint">{f.count.toLocaleString()}</span>
            </li>
          );
        })}
      </ul>
      {facets.length > shown.length && (
        <button type="button" onClick={() => setAll(true)} className="mt-1 text-xs text-muted hover:text-ink">
          {facets.length - shown.length} more
        </button>
      )}
    </div>
  );
}

export function SearchClient() {
  const sp = useSearchParams();
  const q = sp.get("q")?.trim() ?? "";
  const agency = sp.get("agency") ?? undefined;
  const topic = sp.get("topic") ?? undefined;
  const kind = sp.get("kind") ?? undefined;
  const from = sp.get("from") ?? undefined;
  const to = sp.get("to") ?? undefined;
  const sort = SORTS.find((s) => s.value === sp.get("sort"))?.value ?? (q ? "relevance" : "newest");

  const index = useSyncExternalStore(indexStore.subscribe, indexStore.get, indexStore.getServer);
  const results = useMemo(() => {
    const year = (v?: string) => (v && /^\d{4}$/.test(v) ? Number(v) : undefined);
    return search(index.entries, q, { agency, topic, kind, from: year(from), to: year(to) }, sort);
  }, [index, q, agency, topic, kind, from, to, sort]);
  const queryEntities = useMemo(() => findEntitiesInQuery(q), [q]);

  // Reveal count resets whenever the query or filters change: track the key the
  // count belongs to and reset during render if it's stale (React's documented
  // "adjust state on prop change" pattern — no effect needed).
  const resultKey = sp.toString();
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [visibleKey, setVisibleKey] = useState(resultKey);
  if (visibleKey !== resultKey) {
    setVisibleKey(resultKey);
    setVisible(PAGE_SIZE);
  }

  const current: Params = { q: q || undefined, agency, topic, kind, from, to, sort: sp.get("sort") ?? undefined };
  const hrefWith = (change: Params) => buildHref({ ...current, ...change });
  const active: { label: string; clear: Params }[] = [
    ...(agency ? [{ label: `Agency: ${agencyShort(agency)}`, clear: { agency: undefined } }] : []),
    ...(topic ? [{ label: `Topic: ${topicTitle(topic)}`, clear: { topic: undefined } }] : []),
    ...(kind ? [{ label: `Type: ${kind}`, clear: { kind: undefined } }] : []),
    ...(from || to ? [{ label: `Years: ${from || "…"}–${to || "…"}`, clear: { from: undefined, to: undefined } }] : []),
  ];

  const total = results.hits.length;
  const shown = results.hits.slice(0, visible);
  const remaining = total - shown.length;
  const loading = index.entries.length === 0 && !index.failed;

  const facets = (
    <div className="space-y-6 text-sm">
      <FacetList
        title="Type" facets={results.facets.kinds} selected={kind}
        label={(v) => v} href={(v) => hrefWith({ kind: v })}
      />
      <FacetList
        title="Agency" facets={results.facets.agencies} selected={agency}
        label={agencyShort} href={(v) => hrefWith({ agency: v })}
      />
      <FacetList
        title="Topic" facets={results.facets.topics} selected={topic}
        label={topicTitle} href={(v) => hrefWith({ topic: v })}
      />
      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">Year</div>
        <form method="get" action={`${BASE_PATH}/search/`} className="flex flex-wrap items-center gap-2">
          {(["q", "agency", "topic", "kind", "sort"] as const).map((k) =>
            current[k] ? <input key={k} type="hidden" name={k} value={current[k]} /> : null,
          )}
          <input
            name="from" aria-label="From year" defaultValue={from} placeholder="From" inputMode="numeric"
            className="w-16 rounded border border-line bg-paper px-2 py-1 text-sm"
          />
          <span className="text-faint">–</span>
          <input
            name="to" aria-label="To year" defaultValue={to} placeholder="To" inputMode="numeric"
            className="w-16 rounded border border-line bg-paper px-2 py-1 text-sm"
          />
          <button type="submit" className="rounded border border-line px-2 py-1 text-sm hover:border-accent">
            Apply
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <SearchBar key={q} variant="page" initialQuery={q} />

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b border-line-soft pb-3">
        <div>
          <h1 className="text-lg font-semibold text-ink">
            {q ? <>Results for “{q}”</> : "Browse all documents"}
          </h1>
          <p className="text-sm text-muted" role="status">
            {loading
              ? "Loading the index…"
              : `${total.toLocaleString()} ${total === 1 ? "result" : "results"}`}
            {!loading && index.pending > 0 ? " so far — still loading" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          {SORTS.filter((s) => q || s.value !== "relevance").map((s) =>
            s.value === sort ? (
              <span key={s.value} className="font-medium text-ink">{s.label}</span>
            ) : (
              <Link key={s.value} href={hrefWith({ sort: s.value })}>{s.label}</Link>
            ),
          )}
        </div>
      </div>

      {index.failed && (
        <p className="mt-3 rounded border border-line bg-paper px-3 py-2 text-sm text-danger">
          Part of the index didn’t load, so results may be incomplete. Reload the page to try again.
        </p>
      )}

      {active.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-faint">Filters:</span>
          {active.map((a) => (
            <Link
              key={a.label}
              href={hrefWith(a.clear)}
              className="rounded-sm border border-line bg-paper px-2 py-0.5 text-muted hover:border-accent hover:text-ink hover:no-underline"
            >
              {a.label} ✕
            </Link>
          ))}
          <Link href={buildHref({ q: q || undefined })}>Clear all</Link>
        </div>
      )}

      {queryEntities.length >= 2 && <ConnectionPanel entities={queryEntities} entries={index.entries} />}

      {/* grid-cols-1 on mobile is load-bearing: without an explicit template the
          single implicit column sizes to content and overflows the viewport.
          minmax(0,1fr) lets the results column shrink below its content width. */}
      <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-[13rem_minmax(0,1fr)]">
        <details className="rounded border border-line bg-paper px-3 py-2 md:hidden">
          <summary className="cursor-pointer text-sm text-ink">Filter results</summary>
          <div className="mt-4">{facets}</div>
        </details>
        <aside className="hidden md:block">{facets}</aside>

        <div>
          {results.partial && (
            <p className="mb-3 rounded border border-line bg-paper px-3 py-2 text-sm text-muted">
              No record contains every word of this search. These contain some of them.
            </p>
          )}
          {total > 0 ? (
            <>
              <div className="border-t border-line-soft">
                {shown.map((e) => (
                  <ResultCard
                    key={e.item.id}
                    item={e.item}
                    snippetHtml={e.text ? buildSnippet(e.text, results.terms) : undefined}
                  />
                ))}
              </div>
              {remaining > 0 && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisible((v) => v + PAGE_SIZE)}
                    className="rounded border border-line bg-paper px-4 py-2 text-sm text-ink hover:border-accent"
                  >
                    Load {Math.min(PAGE_SIZE, remaining)} more{" "}
                    <span className="text-faint">({remaining.toLocaleString()} left)</span>
                  </button>
                </div>
              )}
            </>
          ) : loading || index.pending > 0 ? null : (
            <div className="rounded border border-line bg-paper p-8 text-center">
              <p className="text-ink">No documents match your search.</p>
              <p className="mt-1 text-sm text-muted">
                Try a different term{active.length > 0 ? ", or " : "."}
                {active.length > 0 && <Link href={buildHref({ q: q || undefined })}>clear your filters</Link>}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

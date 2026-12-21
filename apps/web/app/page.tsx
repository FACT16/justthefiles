import Link from "next/link";
import { SearchBar } from "@/components/search-bar";
import { ResultCard } from "@/components/result-card";
import { ReleaseList } from "@/components/release-list";
import { getRecentlyAdded, getReleaseEvents, getStats, listCollections, toListItem } from "@/lib/api";
import { formatDate } from "@/lib/format";

const EXAMPLE_QUERIES = [
  "Oswald Mexico City",
  "executive order",
  "Warren Commission",
  "UAP",
  "surveillance",
];

export default async function HomePage() {
  const [stats, collections, recent, releases] = await Promise.all([
    getStats(),
    listCollections(),
    getRecentlyAdded(6),
    getReleaseEvents(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="border-b border-line-soft py-10 sm:py-14">
        <h1 className="max-w-2xl text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Search declassified U.S. government documents — and read the originals.
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          Search records from official U.S. government publishers in one place. Every
          result links to the original document at its source.
        </p>

        <div className="mt-5 max-w-2xl">
          <SearchBar variant="large" autoFocus />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-faint">Try:</span>
          {EXAMPLE_QUERIES.map((q) => (
            <Link
              key={q}
              href={`/search?q=${encodeURIComponent(q)}`}
              className="rounded-sm border border-line bg-paper px-2 py-0.5 text-xs text-muted hover:border-accent hover:text-ink hover:no-underline"
            >
              {q}
            </Link>
          ))}
        </div>

        <p className="mt-5 text-xs text-muted">
          {stats.documentCount.toLocaleString()} records and {stats.fileCount.toLocaleString()}{" "}
          individual released files · {stats.addedThisWeek.toLocaleString()} added in the past week ·
          last addition {formatDate(stats.lastAdded)}
        </p>
      </section>

      {/* The method, stated where a first-time visitor will see it. */}
      <section className="border-b border-line-soft py-5">
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="font-medium text-ink">Verbatim excerpts</dt>
            <dd className="mt-0.5 text-muted">
              Body text is extracted from the document itself — or not shown at all.
              Nothing is summarized or paraphrased.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-ink">Original sources</dt>
            <dd className="mt-0.5 text-muted">
              Every record links to its government publisher, and the links are
              re-checked about once a week.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-ink">No interpretation</dt>
            <dd className="mt-0.5 text-muted">
              Search, metadata, and the document. What a record means is left to the
              reader. <Link href="/about">How this works →</Link>
            </dd>
          </div>
        </dl>
      </section>

      <section className="grid grid-cols-1 gap-10 border-b border-line-soft py-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <div className="flex items-baseline justify-between border-b border-line pb-1">
            <h2 className="text-sm font-semibold text-ink">Recently added</h2>
            <Link href="/new" className="text-sm">
              Everything new →
            </Link>
          </div>
          {recent.map((d) => (
            <ResultCard key={d.id} item={toListItem(d)} />
          ))}
        </div>
        <div>
          <h2 className="border-b border-line pb-1 text-sm font-semibold text-ink">
            Declassification releases
          </h2>
          <ReleaseList releases={releases.slice(0, 7)} />
        </div>
      </section>

      <section className="py-8">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-faint">
            Browse by topic
          </h2>
          <Link href="/topics" className="text-sm">
            All topics →
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((c) => (
            <Link
              key={c.slug}
              href={`/topics/${c.slug}`}
              className="block rounded border border-line bg-paper p-4 hover:border-accent hover:no-underline"
            >
              <div className="font-medium text-ink">{c.title}</div>
              <p className="mt-1 line-clamp-3 text-sm text-muted">{c.blurb}</p>
              <div className="mt-2 text-xs text-faint">{c.documentCount.toLocaleString()} documents</div>
            </Link>
          ))}
        </div>
      </section>

    </div>
  );
}

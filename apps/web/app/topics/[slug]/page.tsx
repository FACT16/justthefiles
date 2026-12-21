import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResultCard } from "@/components/result-card";
import { Timeline } from "@/components/timeline";
import { buildSnippet } from "@/lib/search";
import {
  getCollection,
  getCollectionDocuments,
  getTimeline,
  getTopicFiles,
  listCollections,
  toListItem,
} from "@/lib/api";
import { listImagesSync } from "@/lib/images";

// The page lists the newest; search holds the rest.
const LISTED = 30;

// Pre-render every topic page at build time -> static, fully server-rendered HTML
// that search engines can index. This is the organic-traffic surface.
export const dynamicParams = false;

export async function generateStaticParams() {
  const collections = await listCollections();
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const collection = await getCollection((await params).slug);
  if (!collection) return { title: "Topic not found" };
  return { title: collection.title, description: collection.blurb };
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) notFound();

  const [docs, timeline, files] = await Promise.all([
    getCollectionDocuments(slug),
    getTimeline(slug),
    getTopicFiles(slug, 12),
  ]);
  const images = listImagesSync(slug);

  const docTitleById = Object.fromEntries(docs.map((d) => [d.id, d.title]));
  const counts = new Map<string, number>();
  for (const e of docs.flatMap((d) => d.entities)) counts.set(e, (counts.get(e) ?? 0) + 1);
  const entities = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([name]) => name);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="text-xs text-muted">
        <Link href="/">Home</Link>
        <span className="px-1.5 text-faint">/</span>
        <Link href="/topics">Topics</Link>
        <span className="px-1.5 text-faint">/</span>
        <span className="text-faint">{collection.title}</span>
      </nav>

      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink">
        {collection.title}
      </h1>

      {/* Releasing authority and legal basis — the first thing a reader should
          know about any collection of government records. */}
      <div className="mt-3 max-w-2xl rounded border border-line bg-paper px-3 py-2 text-sm text-ink-soft">
        <span className="font-mono text-[10px] uppercase tracking-wider text-faint">
          Provenance
        </span>
        <p className="mt-0.5">{collection.provenance}</p>
      </div>

      <div className="doc-prose mt-4 max-w-2xl space-y-3">
        {collection.overview.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      {images.length > 0 && (
        <div className="mt-8">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-faint">
              Images ({images.length})
            </h2>
            <Link href={`/images?topic=${collection.slug}`} className="text-sm">
              All images →
            </Link>
          </div>
          <ul className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {images.slice(0, 6).map((img) => (
              <li key={img.id} className="rounded border border-line bg-paper">
                <Link
                  href={`/images?topic=${collection.slug}`}
                  className="block hover:no-underline"
                  title={img.title}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- hotlinked archive media */}
                  <img
                    src={img.thumbUrl}
                    alt={img.title}
                    loading="lazy"
                    className="h-24 w-full rounded-t object-cover"
                  />
                  <div className="truncate px-1.5 py-1 text-[11px] text-muted">{img.title}</div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
          {files.total > 0 && (
            <section className="mb-10">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-1">
                <h2 className="text-sm font-semibold text-ink">
                  Released files ({files.total.toLocaleString()})
                </h2>
                <Link href={`/search?topic=${slug}`} className="text-sm">
                  Search every file →
                </Link>
              </div>
              {files.items.map((i) => (
                <ResultCard key={i.id} item={i} />
              ))}
            </section>
          )}
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-1">
            <h2 className="text-sm font-semibold text-ink">
              Records ({docs.length.toLocaleString()})
            </h2>
            <Link href={`/search?topic=${slug}`} className="text-sm">
              Search this topic →
            </Link>
          </div>
          {docs.slice(0, LISTED).map((d) => (
            <ResultCard key={d.id} item={toListItem(d)} snippetHtml={buildSnippet(d.summary, [])} />
          ))}
          {docs.length > LISTED && (
            <p className="mt-5 text-sm">
              <Link href={`/search?topic=${slug}`}>
                See all {docs.length.toLocaleString()} records →
              </Link>
            </p>
          )}
        </div>

        <div className="space-y-8">
          {timeline.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-faint">
                Timeline
              </h2>
              <Timeline events={timeline} docTitleById={docTitleById} />
            </div>
          )}

          {entities.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-faint">
                Key entities
              </h2>
              <ul className="flex flex-wrap gap-2">
                {entities.map((e) => (
                  <li key={e}>
                    <Link
                      href={`/search?q=${encodeURIComponent(e)}`}
                      className="rounded-sm border border-line bg-paper px-2 py-0.5 text-xs text-muted hover:border-accent hover:text-ink hover:no-underline"
                    >
                      {e}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

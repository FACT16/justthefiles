// ── THE SEAM ────────────────────────────────────────────────────────────────
// Server components read data through these functions, at build time. The corpus is
// far too large to ship to a browser, so NEVER import this module (or lib/data)
// from a client component: search uses lib/client-search over the compact index
// that app/data/* emits, and shared constants live in lib/collections.
// ─────────────────────────────────────────────────────────────────────────────

import { AGENCIES, COLLECTIONS } from "./collections";
import { DOCUMENTS, ENTITIES, TIMELINES } from "./data";
import { docTypeLabel } from "./doc-meta";
import { fileItem, RELEASE_FILES, releaseEvents, type ReleaseEvent } from "./release-files";
import type {
  Agency,
  AgencyCode,
  Collection,
  Entity,
  GovDocument,
  ListItem,
  TimelineEvent,
} from "./types";

const TODAY = new Date().toISOString().slice(0, 10);

/** Newest first; undated records, and annual volumes dated ahead, go last. */
const byNewest = (a: { releaseDate: string }, b: { releaseDate: string }) => {
  const key = (d: string) => (d > TODAY ? "" : d);
  return key(b.releaseDate).localeCompare(key(a.releaseDate));
};

export function toListItem(d: GovDocument): ListItem {
  return {
    id: d.id,
    title: d.title,
    agency: d.agency,
    kind: docTypeLabel(d),
    source: d.sourceName,
    topics: d.topics,
    docDate: d.docDate ?? "",
    releaseDate: d.releaseDate,
    addedAt: d.addedAt ?? "",
    url: d.originalUrl,
    page: d.pages.length > 0 && !d.excerptOnly ? d.pages[0].pageNumber : 0,
    hasPage: true,
    detail: d.detail,
  };
}

/** All document ids — used by generateStaticParams to pre-render every document page. */
export async function listDocumentIds(): Promise<string[]> {
  return DOCUMENTS.map((d) => d.id);
}

export async function getDocument(id: string): Promise<GovDocument | null> {
  return DOCUMENTS.find((d) => d.id === id) ?? null;
}

function collectionSize(slug: string): number {
  const collection = COLLECTIONS.find((c) => c.slug === slug);
  const ids = new Set(collection?.documentIds ?? []);
  let n = 0;
  for (const d of DOCUMENTS) if (ids.has(d.id) || d.topics.includes(slug)) n++;
  for (const f of RELEASE_FILES) if (f.topic === slug) n++;
  return n;
}

export type CollectionWithCount = Collection & { documentCount: number };

export async function listCollections(): Promise<CollectionWithCount[]> {
  // Only surface topics with something in them: a newly added topic stays hidden
  // until the pipeline has filled it. documentCount is the real membership (curated + ingested), which the
  // topic cards display — not documentIds.length, which is curated-only.
  return COLLECTIONS.map((c) => ({ ...c, documentCount: collectionSize(c.slug) })).filter(
    (c) => c.documentCount >= 3,
  );
}

export async function getCollection(slug: string): Promise<Collection | null> {
  return COLLECTIONS.find((c) => c.slug === slug) ?? null;
}

export async function getCollectionDocuments(slug: string): Promise<GovDocument[]> {
  const collection = COLLECTIONS.find((c) => c.slug === slug);
  const seen = new Set<string>();
  const result: GovDocument[] = [];

  // Curated documents first, in their hand-ordered sequence.
  for (const id of collection?.documentIds ?? []) {
    const doc = DOCUMENTS.find((d) => d.id === id);
    if (doc && !seen.has(doc.id)) {
      seen.add(doc.id);
      result.push(doc);
    }
  }

  // Then any other document (e.g. ingested records) tagged with this topic.
  for (const doc of [...DOCUMENTS].sort(byNewest)) {
    if (!seen.has(doc.id) && doc.topics.includes(slug)) {
      seen.add(doc.id);
      result.push(doc);
    }
  }

  return result;
}

export async function getTimeline(slug: string): Promise<TimelineEvent[]> {
  return (TIMELINES[slug] ?? []).slice().sort((a, b) => a.date.localeCompare(b.date));
}

/** Files from the archives.gov release tables for a topic, best-described first. */
export async function getTopicFiles(slug: string, limit: number): Promise<{ total: number; items: ListItem[] }> {
  const files = RELEASE_FILES.filter((f) => f.topic === slug);
  const items = [...files]
    .sort((a, b) => Number(Boolean(b.title)) - Number(Boolean(a.title)) || byNewest(a, b))
    .slice(0, limit)
    .map(fileItem);
  return { total: files.length, items };
}

export interface NewDay {
  date: string;
  items: ListItem[];
  /** Records added that day beyond the ones listed. */
  more: number;
  courtOpinions: number;
}

const isCourt = (d: GovDocument) => d.id.startsWith("gov-USCOURTS-");

/** What the pipeline added, day by day, most recent first. */
export async function getNewByDay(days = 14, perDay = 15): Promise<NewDay[]> {
  const byDay = new Map<string, GovDocument[]>();
  for (const d of DOCUMENTS) {
    if (!d.addedAt) continue;
    if (!byDay.has(d.addedAt)) byDay.set(d.addedAt, []);
    byDay.get(d.addedAt)!.push(d);
  }
  return [...byDay.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, days)
    .map(([date, docs]) => {
      const listed = docs.filter((d) => !isCourt(d)).sort(byNewest);
      return {
        date,
        items: listed.slice(0, perDay).map(toListItem),
        more: Math.max(0, listed.length - perDay),
        courtOpinions: docs.length - listed.length,
      };
    });
}

/** Most recently added records, court opinions aside. */
export async function getRecentlyAdded(limit = 6): Promise<GovDocument[]> {
  return DOCUMENTS.filter((d) => d.addedAt && !isCourt(d) && d.releaseDate && d.releaseDate <= TODAY)
    .sort((a, b) => b.addedAt!.localeCompare(a.addedAt!) || byNewest(a, b))
    .slice(0, limit);
}

/** Declassification releases as events: each war.gov/UFO tranche, each archives.gov batch. */
export async function getReleaseEvents(): Promise<ReleaseEvent[]> {
  return releaseEvents(DOCUMENTS);
}

export interface DocumentContext {
  /** How many documents in the archive name each entity this doc names. */
  entityCounts: { name: string; count: number }[];
  /** Chronological neighbors within the doc's primary topic (by document date). */
  before: GovDocument[];
  after: GovDocument[];
  /** Related documents plus the concrete reason (shared entities / topic). */
  related: { doc: GovDocument; shared: string[] }[];
  /** Total documents in the primary topic (for "one of N" framing). */
  topicSize: number;
}

/**
 * Everything the document page needs to place a record in context — who it names
 * (with archive-wide counts), where it sits in its topic's chronology, and what
 * it connects to. All computed from real data; nothing editorialized.
 */
export async function getDocumentContext(doc: GovDocument): Promise<DocumentContext> {
  const entityCounts = doc.entities
    .map((name) => ({
      name,
      count: DOCUMENTS.reduce((n, d) => n + (d.entities.includes(name) ? 1 : 0), 0),
    }))
    .sort((a, b) => b.count - a.count);

  const topicDocs = DOCUMENTS.filter(
    (d) => d.id !== doc.id && d.topics.includes(doc.collection) && (d.docDate ?? d.releaseDate),
  ).sort((a, b) => (a.docDate ?? a.releaseDate).localeCompare(b.docDate ?? b.releaseDate));
  const anchor = doc.docDate ?? doc.releaseDate;
  if (!anchor) topicDocs.length = 0; // an undated record has no place in a chronology
  const before = topicDocs.filter((d) => (d.docDate ?? d.releaseDate) <= anchor).slice(-2);
  const after = topicDocs.filter((d) => (d.docDate ?? d.releaseDate) > anchor).slice(0, 2);

  const entitySet = new Set(doc.entities);
  const related = DOCUMENTS.filter((d) => d.id !== doc.id)
    .map((d) => {
      const shared = d.entities.filter((e) => entitySet.has(e));
      const sharedTopics = d.topics.filter((t) => doc.topics.includes(t)).length;
      return { doc: d, shared, relevance: sharedTopics * 2 + shared.length };
    })
    .filter((r) => r.relevance > 0)
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 5)
    .map(({ doc: d, shared }) => ({ doc: d, shared }));

  return {
    entityCounts,
    before,
    after,
    related,
    topicSize: DOCUMENTS.filter((d) => d.topics.includes(doc.collection)).length,
  };
}

export async function getAgency(code: AgencyCode): Promise<Agency> {
  return AGENCIES[code];
}

export async function getEntities(): Promise<Entity[]> {
  return ENTITIES;
}

export interface CorpusStats {
  documentCount: number;
  fileCount: number;
  addedThisWeek: number;
  /** Last day the pipeline added a record. */
  lastAdded: string;
}

/** Headline counts for the home page. Plain numbers, no rounding theatrics. */
export async function getStats(): Promise<CorpusStats> {
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  return {
    documentCount: DOCUMENTS.length,
    fileCount: RELEASE_FILES.length,
    addedThisWeek: DOCUMENTS.filter((d) => (d.addedAt ?? "") > weekAgo).length,
    lastAdded: DOCUMENTS.reduce((m, d) => ((d.addedAt ?? "") > m ? d.addedAt! : m), ""),
  };
}

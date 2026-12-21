// Search that runs in the browser over the index in app/data/*.
//
// The index arrives in three parts — records, then the released files, then
// extracted text — and search works from the moment the first one lands.

import { fileToItem } from "./file-item";
import { FILES_ROOT, unpackUrl, type FileRow, type RecordsPayload } from "./search-index";
import type { ListItem } from "./types";

export interface Entry {
  item: ListItem;
  entities: string[];
  /** Lowercased searchable fields. */
  title: string;
  names: string;
  body: string;
  /** Extracted text as published, for snippets. */
  text: string;
}

export function recordEntries(p: RecordsPayload): Entry[] {
  return p.rows.map(([id, title, agency, kind, source, topics, docDate, releaseDate, addedAt, page, ents, url, detail]) => {
    const entities = ents.map((e) => p.entities[e]);
    return {
      item: {
        id, title, agency: p.agencies[agency] as ListItem["agency"], kind: p.kinds[kind], source: p.sources[source],
        topics: topics.map((t) => p.topics[t]), docDate, releaseDate, addedAt, url: unpackUrl(id, url), page, hasPage: true, detail,
      },
      entities,
      title: title.toLowerCase(),
      names: `${entities.join(" ")} ${p.kinds[kind]} ${detail}`.toLowerCase(),
      body: "",
      text: "",
    };
  });
}

export function fileEntries(rows: FileRow[]): Entry[] {
  return rows.map(([path, topic, releaseDate, addedAt, rec, title, origin, docDate, from, to, pages]) => {
    const item = fileToItem({ path: FILES_ROOT + path, topic, releaseDate, addedAt, rec, title, origin, docDate, from, to, pages });
    return {
      item,
      entities: [],
      title: item.title.toLowerCase(),
      names: `${item.detail} ${rec} ${origin} ${item.kind}`.toLowerCase(),
      body: path.toLowerCase().replace(/[_/]+/g, " "),
      text: "",
    };
  });
}

export function attachTexts(entries: Entry[], texts: string[]): Entry[] {
  return entries.map((e, i) => (texts[i] ? { ...e, text: texts[i], body: texts[i].toLowerCase() } : e));
}

// ── query ────────────────────────────────────────────────────────────────────

const STOPWORDS = new Set([
  "the", "a", "an", "of", "and", "or", "to", "in", "on", "for", "is", "are",
  "was", "were", "by", "with", "at", "from", "as", "that", "this", "it",
]);

// The government renamed the subject; a search for one should find the other.
const SYNONYMS: Record<string, string[]> = {
  ufo: ["uap", "flying saucer"], ufos: ["ufo", "uap", "flying saucer"], uap: ["ufo", "flying saucer"], uaps: ["uap", "ufo"],
};

/** Each term is a set of alternatives; quoted text is one term. */
export function parseQuery(query: string): string[][] {
  const terms: string[][] = [];
  const rest = query
    .toLowerCase()
    .replace(/\b9\/11\b/g, '"september 11"')
    .replace(/["“”]([^"“”]+)["“”]/g, (_, phrase: string) => {
      const p = phrase.trim();
      if (p) terms.push([p]);
      return " ";
    });
  const words = rest.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((t) => t.length >= 2);
  const kept = words.filter((t) => !STOPWORDS.has(t));
  for (const w of new Set(kept.length || terms.length ? kept : words)) terms.push([w, ...(SYNONYMS[w] ?? [])]);
  return terms;
}

const isWord = (c: string | undefined) => c !== undefined && /[\p{L}\p{N}]/u.test(c);

/** Occurrences of `term` at the start of a word, up to `cap`; whole words count double. */
function hits(field: string, term: string, cap: number): number {
  let n = 0;
  for (let i = field.indexOf(term); i !== -1 && n < cap; i = field.indexOf(term, i + term.length)) {
    if (i > 0 && isWord(field[i - 1])) continue;
    n += isWord(field[i + term.length]) ? 1 : 2;
  }
  return n;
}

export type Sort = "relevance" | "newest" | "added";

export interface Filters {
  agency?: string;
  topic?: string;
  kind?: string;
  from?: number;
  to?: number;
}

export interface Facet {
  value: string;
  count: number;
}

export interface Results {
  hits: Entry[];
  terms: string[];
  /** True when nothing contained every term and these match only some. */
  partial: boolean;
  facets: { agencies: Facet[]; topics: Facet[]; kinds: Facet[] };
}

export function search(entries: Entry[], query: string, filters: Filters, sort: Sort): Results {
  const terms = parseQuery(query);
  const today = new Date().toISOString().slice(0, 10);
  let matched: { e: Entry; score: number }[];
  let partial = false;

  if (terms.length === 0) {
    matched = entries.map((e) => ({ e, score: 0 }));
  } else {
    // Per term, per entry: a weight that favors titles, then names, then body text.
    const weights = terms.map((alts) => {
      const w = new Float32Array(entries.length);
      let df = 0;
      entries.forEach((e, i) => {
        for (const [rank, t] of alts.entries()) {
          const title = hits(e.title, t, 2);
          const names = hits(e.names, t, 2);
          const body = hits(e.body, t, 12);
          if (!title && !names && !body) continue;
          const s = title * 3 + names * 1.5 + (3 * body) / (body + 4);
          w[i] = Math.max(w[i], rank === 0 ? s : s * 0.7);
        }
        if (w[i] > 0) df++;
      });
      const idf = Math.log(1 + entries.length / (1 + df));
      return w.map((x) => x * idf);
    });
    const phrase = terms.length > 1 ? query.toLowerCase().replace(/["“”]/g, "").trim() : "";
    const score = (need: number) => {
      const out: { e: Entry; score: number }[] = [];
      entries.forEach((e, i) => {
        let sum = 0;
        let n = 0;
        for (const w of weights) if (w[i] > 0) { sum += w[i]; n++; }
        if (n < need) return;
        if (phrase && e.title.includes(phrase)) sum *= 1.6;
        else if (phrase && e.body.includes(phrase)) sum *= 1.3;
        out.push({ e, score: sum * n });
      });
      return out;
    };
    matched = score(terms.length);
    if (matched.length === 0 && terms.length > 1) {
      matched = score(1);
      partial = matched.length > 0;
    }
  }

  const year = (e: Entry) => Number((e.item.docDate || e.item.releaseDate).slice(0, 4)) || 0;
  const tests = {
    agency: (e: Entry) => !filters.agency || e.item.agency === filters.agency,
    topic: (e: Entry) => !filters.topic || e.item.topics.includes(filters.topic),
    kind: (e: Entry) => !filters.kind || e.item.kind === filters.kind,
    year: (e: Entry) => (!filters.from || year(e) >= filters.from) && (!filters.to || (year(e) > 0 && year(e) <= filters.to)),
  };
  // Each facet counts what its options would return with the other filters kept.
  const count = (skip: keyof typeof tests, values: (e: Entry) => string[]): Facet[] => {
    const m = new Map<string, number>();
    for (const { e } of matched) {
      if (!Object.entries(tests).every(([k, t]) => k === skip || t(e))) continue;
      for (const v of values(e)) m.set(v, (m.get(v) ?? 0) + 1);
    }
    return [...m].map(([value, n]) => ({ value, count: n })).sort((a, b) => b.count - a.count);
  };
  const facets = {
    agencies: count("agency", (e) => [e.item.agency]),
    topics: count("topic", (e) => e.item.topics),
    kinds: count("kind", (e) => [e.item.kind]),
  };

  // Annual volumes are dated ahead of publication; don't let them top "newest".
  const released = (e: Entry) => (e.item.releaseDate > today ? "" : e.item.releaseDate);
  const cmp = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);
  const order: Record<Sort, (a: { e: Entry; score: number }, b: { e: Entry; score: number }) => number> = {
    relevance: (a, b) => b.score - a.score || cmp(released(a.e), released(b.e)),
    newest: (a, b) => cmp(released(a.e), released(b.e)) || b.score - a.score,
    added: (a, b) => cmp(a.e.item.addedAt, b.e.item.addedAt) || cmp(released(a.e), released(b.e)),
  };
  const kept = matched.filter(({ e }) => Object.values(tests).every((t) => t(e))).sort(order[sort]);
  return { hits: kept.map((m) => m.e), terms: terms.flat(), partial, facets };
}

// ── loading ──────────────────────────────────────────────────────────────────

export interface Index {
  entries: Entry[];
  /** Parts still on their way. */
  pending: number;
  failed: boolean;
}

const EMPTY: Index = { entries: [], pending: 3, failed: false };
let state = EMPTY;
let started = false;
const listeners = new Set<() => void>();

const publish = (next: Index) => {
  state = next;
  listeners.forEach((l) => l());
};

async function load() {
  const get = async <T,>(name: string): Promise<T> => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/${name}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  };
  let records: Entry[] = [];
  let files: Entry[] = [];
  let pending = 3;
  const parts = [
    { name: "records", apply: (d: unknown) => { records = recordEntries(d as RecordsPayload); } },
    { name: "files", apply: (d: unknown) => { files = fileEntries(d as FileRow[]); } },
    { name: "texts", apply: (d: unknown) => { records = attachTexts(records, d as string[]); } },
  ];
  const requests = parts.map((p) => get<unknown>(p.name));
  requests.forEach((r) => r.catch(() => {})); // each failure is handled below, in order
  for (const [i, p] of parts.entries()) {
    try {
      p.apply(await requests[i]);
      publish({ entries: [...records, ...files], pending: --pending, failed: state.failed });
    } catch {
      publish({ ...state, pending: --pending, failed: true });
    }
  }
}

export const indexStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    if (!started) {
      started = true;
      void load();
    }
    return () => void listeners.delete(listener);
  },
  get: () => state,
  getServer: () => EMPTY,
};

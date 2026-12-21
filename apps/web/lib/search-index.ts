// Wire format of the search index: what app/data/* writes at build time and
// lib/client-search reads in the browser. Rows are arrays, with repeated strings
// pulled into tables, because this is the largest thing a visitor downloads.

export interface RecordsPayload {
  agencies: string[];
  kinds: string[];
  sources: string[];
  topics: string[];
  entities: string[];
  /** id, title, agency, kind, source, topics, docDate, releaseDate, addedAt, page, entities, url, detail */
  rows: [string, string, number, number, number, number[], string, string, string, number, number[], string, string][];
}

/** path (below /files/research/), topic, releaseDate, addedAt, rec, title, origin, docDate, from, to, pages */
export type FileRow = [string, string, string, string, string, string, string, string, string, string, number];

export const FILES_ROOT = "/files/research/";
const GOVINFO = "https://www.govinfo.gov/app/details/";

/** GovInfo links follow from the id, so the index leaves them out. */
export const packUrl = (id: string, url: string) => (url === GOVINFO + id.slice(4) ? "" : url);
export const unpackUrl = (id: string, url: string) => url || GOVINFO + id.slice(4);

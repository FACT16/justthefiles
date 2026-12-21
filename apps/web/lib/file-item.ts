// A released file as a result row. Shared by server pages and browser search.

import { displayTitle } from "./doc-meta";
import type { AgencyCode, ListItem } from "./types";

export interface ReleaseFile {
  path: string;
  topic: string;
  releaseDate: string;
  addedAt: string;
  /** JFK Collection record number, e.g. "104-10001-10015". */
  rec?: string;
  title?: string;
  origin?: string;
  docDate?: string;
  from?: string;
  to?: string;
  pages?: number;
}

const ORIGIN: Record<string, AgencyCode> = {
  CIA: "CIA", "CENTRAL INTELLIGENCE AGENCY": "CIA", FBI: "FBI", NSA: "NSA", DOJ: "DOJ",
  DOS: "STATE", STATE: "STATE", OSD: "DOD", DOD: "DOD", USA: "DOD", USAF: "USAF", WH: "WH",
  SSCIA: "SENATE", WC: "COMMISSION",
};

function fileName(path: string): string {
  return path.split("/").pop()!.replace(/\.[a-z0-9]+$/i, "");
}

export function fileToItem(f: ReleaseFile): ListItem {
  const who = f.topic === "jfk" ? "JFK" : f.path.includes("/rfk/") ? "RFK" : "MLK";
  // The Archives' own title where it published one; otherwise its file name.
  const title = f.title
    ? displayTitle(f.title)
    : f.rec && f.topic === "jfk"
      ? `JFK record ${f.rec}`
      : fileName(f.path).replace(/_+/g, " ").replace(/-+part /, ", part ");
  return {
    id: f.path,
    title,
    agency: ORIGIN[f.origin ?? ""] ?? (f.origin ? "OTHER" : "NARA"),
    kind: `${who} release file`,
    source: "National Archives",
    topics: [f.topic],
    docDate: f.docDate ?? "",
    releaseDate: f.releaseDate,
    addedAt: f.addedAt,
    url: `https://www.archives.gov${encodeURI(f.path).replace(/#/g, "%23")}`,
    page: 0,
    hasPage: false,
    detail: [
      f.rec && f.title ? `Record ${f.rec}` : "",
      f.from ? `From: ${f.from}` : "",
      f.to ? `To: ${f.to}` : "",
      f.pages ? `${f.pages} ${f.pages === 1 ? "page" : "pages"}` : "",
    ].filter(Boolean).join(" · "),
  };
}

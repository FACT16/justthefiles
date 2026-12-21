// Individual files from the National Archives' JFK, RFK, and MLK release tables
// (scripts/release-lists.mjs). Server-side: the list is large.

import raw from "./generated-release-files.json";
import { fileToItem, type ReleaseFile } from "./file-item";
import type { GovDocument, ListItem } from "./types";

export const RELEASE_FILES = raw as unknown as ReleaseFile[];

export const fileItem = (f: ReleaseFile): ListItem => fileToItem(f);

export interface ReleaseEvent {
  date: string;
  title: string;
  source: string;
  count?: number;
  /** In-site path to browse it. */
  href: string;
}

const subject = (f: ReleaseFile) =>
  f.topic === "jfk" ? "JFK" : f.path.includes("/rfk/") ? "RFK" : "MLK";

export function releaseEvents(documents: GovDocument[]): ReleaseEvent[] {
  const events: ReleaseEvent[] = [];
  const tranches = new Map<string, { date: string; count: number }>();
  for (const d of documents) {
    const release = d.id.startsWith("pursue-") && d.detail && d.tags.find((t) => /^release \d+$/.test(t));
    if (!release) continue;
    const t = tranches.get(release) ?? { date: d.releaseDate, count: 0 };
    t.count++;
    tranches.set(release, t);
  }
  for (const [release, { date, count }] of tranches) {
    events.push({
      date,
      title: `UFO/UAP files, ${release.replace("release", "Release")}`,
      source: "war.gov/UFO",
      count,
      href: `/search?topic=uap&q=${encodeURIComponent(`"${release}"`)}`,
    });
  }
  const batches = new Map<string, { date: string; who: string; topic: string; count: number }>();
  for (const f of RELEASE_FILES) {
    if (!f.releaseDate) continue;
    const key = `${subject(f)}|${f.releaseDate}`;
    const b = batches.get(key) ?? { date: f.releaseDate, who: subject(f), topic: f.topic, count: 0 };
    b.count++;
    batches.set(key, b);
  }
  for (const b of batches.values()) {
    events.push({
      date: b.date,
      title: `${b.who} assassination records`,
      source: "National Archives",
      count: b.count,
      href: `/topics/${b.topic}/`,
    });
  }
  return events.sort((a, b) => b.date.localeCompare(a.date));
}

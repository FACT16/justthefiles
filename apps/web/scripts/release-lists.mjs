// National Archives release lists — the individual files behind the big releases.
//
// NARA publishes the JFK, RFK, and MLK assassination records as plain HTML tables
// listing every released PDF, and appends to those tables when it releases more.
// Watching the tables turns "one link to the release" into one searchable entry
// per file, and a later tranche shows up as new rows.
//
// These entries are deliberately light (path + dates): most of the files are
// scans with no text layer, so there is nothing to extract, and each entry links
// straight to the PDF at archives.gov.

import { readFile, writeFile } from "node:fs/promises";

const FILE = new URL("../lib/generated-release-files.json", import.meta.url);

const LISTS = [
  { topic: "jfk", url: "https://www.archives.gov/research/jfk/release-2025" },
  { topic: "jfk", url: "https://www.archives.gov/research/jfk/release2023" },
  { topic: "jfk", url: "https://www.archives.gov/research/jfk/release2022" },
  { topic: "jfk", url: "https://www.archives.gov/research/jfk/release2021" },
  { topic: "rfk-mlk", url: "https://www.archives.gov/research/rfk" },
  { topic: "rfk-mlk", url: "https://www.archives.gov/research/mlk" },
];

/** "03/18/2025" -> "2025-03-18" */
const usDate = (s) => {
  const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s || "");
  return m ? `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}` : "";
};

export function parseReleaseList(html) {
  const out = new Map();
  for (const [row] of html.matchAll(/<tr\b[\s\S]*?<\/tr>/gi)) {
    const text = row.replace(/<[^>]*>/g, " ");
    for (const m of row.matchAll(/href="(?:https:\/\/www\.archives\.gov)?(\/files\/research\/[^"]+\.(?:pdf|mp3|wav))"/gi)) {
      const path = m[1].replace(/&amp;/g, "&");
      if (out.has(path)) continue;
      // The path carries the release date when the table cell doesn't.
      const p = /\/releases\/(\d{4})\/(\d{2})(\d{2})\//.exec(path);
      out.set(path, usDate(text) || (p ? `${p[1]}-${p[2]}-${p[3]}` : ""));
    }
  }
  return out;
}

const META = ["title", "origin", "docDate", "from", "to", "pages"];
const recordNumber = (path) => /(?<!\d)(\d{3}-\d{5}-\d{5})(?!\d)/.exec(path)?.[1];

/**
 * The same JFK record is re-released as redactions are lifted. Keep its latest
 * version only, and carry the Archives' metadata — published for some releases
 * but not others — across every file with that record number.
 */
export function mergeVersions(files) {
  const byRecord = new Map();
  const out = [];
  for (const f of files) {
    f.rec ||= recordNumber(f.path);
    if (!f.rec) {
      out.push(f);
      continue;
    }
    if (!byRecord.has(f.rec)) byRecord.set(f.rec, []);
    byRecord.get(f.rec).push(f);
  }
  for (const versions of byRecord.values()) {
    const meta = {};
    for (const f of versions) for (const k of META) if (f[k]) meta[k] ??= f[k];
    const jfk = versions.filter((f) => f.topic === "jfk");
    const latest = jfk.reduce((d, f) => (f.releaseDate > d ? f.releaseDate : d), "");
    for (const f of versions) if (f.topic !== "jfk" || f.releaseDate === latest) out.push({ ...f, ...meta });
  }
  return out;
}

export async function loadFiles() {
  try {
    return JSON.parse(await readFile(FILE, "utf8"));
  } catch {
    return []; // first run
  }
}

export async function saveFiles(files) {
  const out = mergeVersions(files).sort((a, b) => (a.path < b.path ? -1 : 1));
  await writeFile(FILE, `[\n${out.map((f) => JSON.stringify(f)).join(",\n")}\n]\n`);
  return out;
}

export async function ingestReleaseLists(fetchPage, today) {
  const previous = await loadFiles();
  const byPath = new Map(previous.map((f) => [f.path, f]));
  const heldSince = new Map(previous.filter((f) => f.topic === "jfk" && f.rec).map((f) => [f.rec, f.releaseDate]));
  const failures = [];
  let added = 0;
  for (const { topic, url } of LISTS) {
    const name = url.split("/").pop();
    try {
      const res = await fetchPage(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = parseReleaseList(await res.text());
      if (rows.size === 0) throw new Error("no files found in page");
      for (const [path, releaseDate] of rows) {
        if (byPath.has(path)) continue;
        // An older table still lists versions a later release has replaced.
        if (topic === "jfk" && heldSince.get(recordNumber(path)) > releaseDate) continue;
        byPath.set(path, { path, topic, releaseDate, addedAt: today });
        added++;
      }
    } catch (err) {
      failures.push(`${name} (${err.message})`);
    }
  }
  // Accumulates like the main corpus: a failed or shortened page never removes entries.
  const files = await saveFiles([...byPath.values()]);
  return { total: files.length, added, failures };
}

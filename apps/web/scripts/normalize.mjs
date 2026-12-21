// Date and collection rules applied to every record on every run. Idempotent, so
// it also repairs records ingested before a rule existed.

const PURSUE_DATES = {
  1: "2026-05-08", 2: "2026-05-22", 3: "2026-06-12", 4: "2026-07-10", 5: "2026-08-07",
  6: "2026-09-18", 7: "2026-10-23", 8: "2026-11-20", 9: "2026-12-11",
};

export const pursueRelease = (url) => Number(/release[_-]?0*(\d+)/i.exec(url)?.[1]) || null;

export function normalizeRecord(doc, today) {
  // First day this archive held the record. Never changes once set.
  doc.addedAt ||= today;

  // An unknown date is unknown, not January 1, 1970.
  if (doc.releaseDate === "1970-01-01" && doc.docDate !== "1970-01-01") doc.releaseDate = "";

  if (doc.id.startsWith("gov-")) {
    // GovInfo's lastModified is when GPO touched the package, not when the
    // document came out; a 1906 report re-scanned last week is still from 1906.
    if (doc.docDate) doc.releaseDate = doc.docDate;
    if (doc.id.startsWith("gov-USCOURTS-")) {
      doc.topics = [...new Set(["court-opinions", ...doc.topics.filter((t) => t !== "latest")])];
      if (doc.collection === "latest") doc.collection = "court-opinions";
    }
  }

  if (doc.id.startsWith("pursue-") && /\/medialink\/ufo\/.*\.zip$/i.test(doc.originalUrl)) {
    const n = pursueRelease(doc.originalUrl);
    if (n && PURSUE_DATES[n]) doc.releaseDate = PURSUE_DATES[n];
    if (n) doc.title = `UFO/UAP files, Release ${n} — document bundle (ZIP)`;
  }
  return doc;
}

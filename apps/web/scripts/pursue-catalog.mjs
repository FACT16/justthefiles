// The war.gov/UFO portal draws its listing from a CSV catalog: one row per file,
// with the Department of War's own title, description, agency, incident date, and
// location. Reading that gives one record per file, where the page's HTML only
// links a ZIP bundle per release.

const AGENCY = {
  "Department of War": "DOD", FBI: "FBI", CIA: "CIA", "Department of State": "STATE",
  "National Archives and Records Administration": "NARA", "Executive Office of the President": "WH",
  "Office of the Director of National Intelligence": "ODNI",
};
const KIND = { PDF: "document", VID: "video", IMG: "image", AUD: "audio recording" };

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') cell += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  const [head = [], ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").replace(/\s+/g, " ").trim()])));
}

/** "7/20/52" or "12/11/26" -> ISO. A two-digit year still to come means the 1900s. */
function usDate(s) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(s);
  if (!m) return null;
  let y = Number(m[3]);
  if (y < 100) y += y + 2000 > new Date().getFullYear() ? 1900 : 2000;
  return `${y}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
}

export const catalogUrl = (html) => {
  const m = /["'(]([^"'()\s]*\/uap-data\.csv[^"'()\s]*)/i.exec(html.replace(/\\\//g, "/"));
  return m ? new URL(m[1], "https://www.war.gov").href : null;
};

export function catalogRecords(csv) {
  const rows = parseCsv(csv).filter((r) => r.Title && usDate(r["Release Date"]));
  const releases = [...new Set(rows.map((r) => usDate(r["Release Date"])))].sort();
  return rows.map((r) => {
    const releaseDate = usDate(r["Release Date"]);
    const release = releases.indexOf(releaseDate) + 1;
    const incident = r["Incident Date"].replace(/^n\/?a$/i, "");
    const place = r["Incident Location"].replace(/^n\/?a$/i, "");
    const dvids = r["DVIDS Video ID"];
    const link = r["PDF | Image Link"];
    return {
      id: `pursue-${r.Title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 100).replace(/^-+|-+$/g, "")}`,
      title: r.Title,
      agency: AGENCY[r.Agency] ?? "OTHER",
      collection: "uap",
      topics: ["uap"],
      docDate: usDate(incident),
      ...(incident && !usDate(incident) ? { docDateLabel: incident } : {}),
      releaseDate,
      classificationEra: "Declassified (PURSUE release)",
      originalUrl: link
        ? new URL(link).href
        : /^\d+$/.test(dvids) ? `https://www.dvidshub.net/${/^AUD/i.test(r.Type) ? "audio" : "video"}/${dvids}` : "https://www.war.gov/ufo/",
      sourceName: "U.S. Department of War (war.gov/UFO)",
      language: "English",
      summary: r["Description Blurb"], // the portal's own description
      pages: [],
      entities: [],
      tags: ["UAP", "PURSUE", KIND[r.Type.toUpperCase()] ?? "file", `release ${release}`],
      detail: [`Release ${release}`, r.Agency, place, incident && `Incident date: ${incident}`].filter(Boolean).join(" · "),
    };
  });
}

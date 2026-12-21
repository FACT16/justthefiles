"""One-off import of NARA's published JFK release spreadsheets.

    python3 scripts/import-jfk-metadata.py <dir-with-xlsx> > rows.json
    node scripts/import-jfk-metadata.mjs rows.json

The spreadsheets (2017-2018, 2021, 2022, 2023) are linked from
archives.gov/research/jfk and carry the Archives' own metadata for each file:
title, originating agency, sender, recipient, date. They don't change once
published, so this is not part of the scheduled run. Needs openpyxl.
"""
import datetime, json, re, sys
import openpyxl

COLS = {
    "file": ("File Name", "File Title"), "rec": ("Record Num", "Record Number"),
    "released": ("NARA Release Date",), "date": ("Doc Date", "Document Date"),
    "to": ("To Name", "To"), "from": ("From Name", "From"), "title": ("Title",),
    "pages": ("Num Pages", "Original Document Pages"), "origin": ("Originator",),
}

def iso(v):
    if isinstance(v, datetime.datetime):
        return v.strftime("%Y-%m-%d")
    m = re.match(r"(\d{2})/(\d{2})/(\d{4})", str(v or ""))
    if not m or m[3] == "0000":
        return ""
    mo, d = ("01" if m[1] == "00" else m[1]), ("01" if m[2] == "00" else m[2])
    return f"{m[3]}-{mo}-{d}"

def text(v):
    s = re.sub(r"\s+", " ", str(v if v is not None else "")).strip()
    return "" if re.fullmatch(r"\[?(no title|restricted|blank|none|n/a)\]?\.?", s, re.I) else s

out = []
for year in ("2017-2018", "2021", "2022", "2023"):
    ws = openpyxl.load_workbook(f"{sys.argv[1]}/jfk{year}.xlsx", read_only=True).active
    rows = ws.iter_rows(values_only=True)
    head = [str(h or "") for h in next(rows)]
    ix = {k: next(head.index(n) for n in names if n in head) for k, names in COLS.items()}
    for r in rows:
        name = text(r[ix["file"]])
        if not name:
            continue
        if year == "2021":
            name = "2021/" + name.lower()
        out.append({
            "path": f"/files/research/jfk/releases/{name}", "rec": text(r[ix["rec"]]),
            "releaseDate": iso(r[ix["released"]]), "docDate": iso(r[ix["date"]]),
            "title": text(r[ix["title"]])[:200], "to": text(r[ix["to"]])[:80],
            "from": text(r[ix["from"]])[:80], "origin": text(r[ix["origin"]]),
            "pages": r[ix["pages"]] if isinstance(r[ix["pages"]], int) else 0,
        })
json.dump(out, sys.stdout)

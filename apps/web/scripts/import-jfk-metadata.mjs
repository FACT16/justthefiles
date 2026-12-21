// Second half of the one-off JFK metadata import — see import-jfk-metadata.py.
import { readFile } from "node:fs/promises";
import { loadFiles, saveFiles } from "./release-lists.mjs";

const rows = JSON.parse(await readFile(process.argv[2], "utf8"));
const today = new Date().toISOString().slice(0, 10);
const files = await loadFiles();
const known = new Set(files.map((f) => f.path));
for (const r of rows) {
  const entry = { path: r.path, topic: "jfk", releaseDate: r.releaseDate, addedAt: today };
  for (const k of ["rec", "title", "origin", "docDate", "from", "to", "pages"]) if (r[k]) entry[k] = r[k];
  if (!known.has(r.path)) files.push(entry);
  else Object.assign(files.find((f) => f.path === r.path), entry);
  known.add(r.path);
}
console.log(`${(await saveFiles(files)).length} files after merge`);

// Drop the client-navigation payloads Next writes beside every document page.
// Document pages are only ever reached by ordinary links (components/doc-link),
// so nothing requests these, and they are almost half the size of the site.
import { readdir, rm, stat } from "node:fs/promises";

const DIR = new URL("../out/documents/", import.meta.url);
let files = 0;
let bytes = 0;
for (const page of await readdir(DIR)) {
  for (const name of await readdir(new URL(`${page}/`, DIR)).catch(() => [])) {
    if (!name.endsWith(".txt")) continue;
    const file = new URL(`${page}/${name}`, DIR);
    bytes += (await stat(file)).size;
    files++;
    await rm(file);
  }
}
console.log(`Pruned ${files} navigation files (${Math.round(bytes / 1e6)} MB) from document pages.`);

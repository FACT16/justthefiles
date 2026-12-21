// Snippet building for result rows. Pure, usable on server and client.

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * A ~240-character window of `text` around the first matched term, with matches
 * wrapped in <mark>. Everything else is HTML-escaped, so it is safe to render.
 */
export function buildSnippet(text: string, terms: string[], windowSize = 240): string {
  const pattern = terms.map(escapeRegExp).filter(Boolean).join("|");
  const re = pattern ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${pattern})`, "giu") : null;
  const anchor = re ? text.search(re) : -1;
  const start = anchor > 0 ? Math.max(0, anchor - Math.floor(windowSize / 3)) : 0;
  const end = Math.min(text.length, start + windowSize);
  const slice = text.slice(start, end).trim();

  let html = "";
  let at = 0;
  for (const m of re ? slice.matchAll(re) : []) {
    html += `${escapeHtml(slice.slice(at, m.index))}<mark>${escapeHtml(m[0])}</mark>`;
    at = m.index + m[0].length;
  }
  html += escapeHtml(slice.slice(at));
  return `${start > 0 ? "… " : ""}${html}${end < text.length ? " …" : ""}`;
}

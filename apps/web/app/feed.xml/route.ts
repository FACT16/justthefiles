import { getRecentlyAdded } from "@/lib/api";
import { displayTitle, docTypeLabel } from "@/lib/doc-meta";

export const dynamic = "force-static";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const xml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const items = (await getRecentlyAdded(60)).map((d) => {
    const url = `${SITE_URL}/documents/${d.id}/`;
    return `<item><title>${xml(displayTitle(d.title))}</title><link>${xml(url)}</link><guid>${xml(url)}</guid><pubDate>${new Date(d.addedAt!).toUTCString()}</pubDate><category>${xml(docTypeLabel(d))}</category><description>${xml(d.summary || `${docTypeLabel(d)} · ${d.sourceName}`)}</description></item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Just the Files: newly added records</title><link>${SITE_URL}/new/</link><description>U.S. government records added to the archive.</description>\n${items.join("\n")}\n</channel></rss>\n`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}

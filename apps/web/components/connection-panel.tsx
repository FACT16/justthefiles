"use client";

import Link from "next/link";
import type { Entry } from "@/lib/client-search";
import { displayTitle } from "@/lib/doc-meta";
import { formatDate } from "@/lib/format";
import { DocLink } from "./doc-link";

// Shown when a search names 2+ known entities: the documents whose text names all
// of them, and the other names in those documents. Entity membership is baked in
// from full text by scripts/enrich.mjs, so this can find documents where the names
// fall outside the excerpt that search itself covers.
export function ConnectionPanel({ entities, entries }: { entities: string[]; entries: Entry[] }) {
  const documents = entries
    .filter((d) => entities.every((e) => d.entities.includes(e)))
    .sort((a, b) => b.item.releaseDate.localeCompare(a.item.releaseDate));
  if (documents.length === 0) return null;

  const counts = new Map<string, number>();
  for (const d of documents) {
    for (const e of d.entities) if (!entities.includes(e)) counts.set(e, (counts.get(e) ?? 0) + 1);
  }
  const related = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <details className="mt-4 rounded border border-line bg-paper p-4">
      <summary className="cursor-pointer text-sm text-ink">
        <strong>{entities.join(" and ")}</strong> are named together in the full text of{" "}
        <strong>{documents.length.toLocaleString()}</strong>{" "}
        {documents.length === 1 ? "document" : "documents"}
      </summary>
      <ul className="mt-3 divide-y divide-line-soft border-t border-line-soft">
        {documents.slice(0, 8).map((d) => (
          <li key={d.item.id} className="py-2">
            <DocLink id={d.item.id} className="text-sm text-link">
              {displayTitle(d.item.title)}
            </DocLink>
            <div className="mt-0.5 text-xs text-faint">
              {d.item.kind} · {formatDate(d.item.releaseDate)}
            </div>
          </li>
        ))}
      </ul>
      {related.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1 text-xs">
          <span className="text-faint">Also named in these documents:</span>
          {related.map(([name, n]) => (
            <Link
              key={name}
              href={`/search?q=${encodeURIComponent([...entities, name].join(" "))}`}
              className="rounded-sm border border-line bg-paper px-1.5 py-0.5 text-muted hover:border-accent hover:text-ink hover:no-underline"
            >
              {name} <span className="text-faint">({n})</span>
            </Link>
          ))}
        </div>
      )}
    </details>
  );
}

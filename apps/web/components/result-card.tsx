import type { ListItem } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { displayTitle } from "@/lib/doc-meta";
import { AgencyBadge } from "./agency-badge";
import { DocLink } from "./doc-link";

/** GovInfo and catalog dates say when a document is from; release files and drops, when it came out. */
function dateLabel(i: ListItem): string {
  if (!i.hasPage) {
    return [i.docDate && `Dated ${formatDate(i.docDate)}`, i.releaseDate && `Released ${formatDate(i.releaseDate)}`]
      .filter(Boolean)
      .join(" · ");
  }
  const date = i.releaseDate || i.docDate;
  if (!date) return "Undated";
  return `${/^(gov|nara)-/.test(i.id) ? "Dated" : "Released"} ${formatDate(date)}`;
}

export function ResultCard({ item: i, snippetHtml }: { item: ListItem; snippetHtml?: string }) {
  return (
    <article className="border-b border-line-soft py-4">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
        <AgencyBadge code={i.agency} />
        <span className="text-ink-soft">{i.kind}</span>
        <span aria-hidden>·</span>
        <span>{dateLabel(i)}</span>
        <span aria-hidden>·</span>
        <span>{i.source}</span>
      </div>

      <h3 className="mt-1.5 text-[1.0625rem] leading-snug [overflow-wrap:anywhere]">
        {i.hasPage ? (
          <DocLink id={i.id} className="font-medium text-link">
            {displayTitle(i.title)}
          </DocLink>
        ) : (
          <a href={i.url} target="_blank" rel="noopener noreferrer" className="font-medium text-link">
            {i.title}
          </a>
        )}
      </h3>

      {i.detail ? <p className="mt-1 text-sm text-ink-soft">{i.detail}</p> : null}
      {snippetHtml ? (
        <p
          className="mt-1.5 text-sm leading-relaxed text-ink-soft"
          // Snippet text is HTML-escaped in buildSnippet(); only <mark> is injected.
          dangerouslySetInnerHTML={{ __html: snippetHtml }}
        />
      ) : null}

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        {i.hasPage ? (
          <DocLink id={i.id} className="text-muted hover:text-ink">
            Record details
          </DocLink>
        ) : null}
        <a href={i.url} target="_blank" rel="noopener noreferrer" className="text-link">
          {i.hasPage ? "View original" : "Open the file at archives.gov"} ↗
        </a>
      </div>
    </article>
  );
}

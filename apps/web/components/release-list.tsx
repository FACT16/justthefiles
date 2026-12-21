import Link from "next/link";
import type { ReleaseEvent } from "@/lib/release-files";
import { formatDate, pluralize } from "@/lib/format";

export function ReleaseList({ releases }: { releases: ReleaseEvent[] }) {
  return (
    <ul className="divide-y divide-line-soft">
      {releases.map((r) => (
        <li key={`${r.date}-${r.title}`} className="py-3">
          <Link href={r.href} className="font-medium">{r.title}</Link>
          <div className="mt-0.5 text-xs text-muted">
            {formatDate(r.date)} · {r.source}
            {r.count ? ` · ${pluralize(r.count, "file")}` : ""}
          </div>
        </li>
      ))}
    </ul>
  );
}

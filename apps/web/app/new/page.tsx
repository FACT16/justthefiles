import Link from "next/link";
import type { Metadata } from "next";
import { ReleaseList } from "@/components/release-list";
import { ResultCard } from "@/components/result-card";
import { getNewByDay, getReleaseEvents } from "@/lib/api";
import { formatDate, pluralize } from "@/lib/format";

export const metadata: Metadata = {
  title: "What’s new",
  description: "Records added to the archive, day by day, and the latest declassification releases.",
};

export default async function NewPage() {
  const [days, releases] = await Promise.all([getNewByDay(), getReleaseEvents()]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-xl font-semibold text-ink">What’s new</h1>
      <p className="mt-1 max-w-2xl text-muted">
        Official sources are checked four times a day. This is what those checks found, by
        the day it was added here.{" "}
        <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/feed.xml`}>Follow by RSS</a>
      </p>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="order-2 space-y-10 lg:order-1">
          {days.map((day) => (
            <section key={day.date}>
              <h2 className="border-b border-line pb-1 text-sm font-semibold text-ink">
                {formatDate(day.date)}
              </h2>
              {day.items.map((i) => (
                <ResultCard key={i.id} item={i} />
              ))}
              {(day.more > 0 || day.courtOpinions > 0) && (
                <p className="mt-3 text-sm text-muted">
                  {day.items.length > 0 ? "Also added: " : "Added: "}
                  {[
                    day.more > 0 ? pluralize(day.more, "more record") : "",
                    day.courtOpinions > 0 ? pluralize(day.courtOpinions, "federal court opinion") : "",
                  ].filter(Boolean).join(" and ")}
                  . <Link href="/search?sort=added">Browse recently added</Link>
                </p>
              )}
            </section>
          ))}
        </div>

        <aside className="order-1 lg:order-2">
          <h2 className="border-b border-line pb-1 text-sm font-semibold text-ink">
            Declassification releases
          </h2>
          <ReleaseList releases={releases.slice(0, 12)} />
        </aside>
      </div>
    </div>
  );
}

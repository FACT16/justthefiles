import { toListItem } from "@/lib/api";
import { DOCUMENTS } from "@/lib/data";
import { packUrl, type RecordsPayload } from "@/lib/search-index";

export const dynamic = "force-static";

function table() {
  const values: string[] = [];
  const index = new Map<string, number>();
  const id = (v: string) => {
    if (!index.has(v)) index.set(v, values.push(v) - 1);
    return index.get(v)!;
  };
  return { values, id };
}

export function GET() {
  const [agencies, kinds, sources, topics, entities] = [table(), table(), table(), table(), table()];
  const rows: RecordsPayload["rows"] = DOCUMENTS.map((d) => {
    const i = toListItem(d);
    return [
      i.id, i.title, agencies.id(i.agency), kinds.id(i.kind), sources.id(i.source),
      i.topics.map(topics.id), i.docDate, i.releaseDate, i.addedAt, i.page,
      d.entities.map(entities.id), packUrl(i.id, i.url), i.detail ?? "",
    ];
  });
  const payload: RecordsPayload = {
    agencies: agencies.values, kinds: kinds.values, sources: sources.values,
    topics: topics.values, entities: entities.values, rows,
  };
  return Response.json(payload);
}

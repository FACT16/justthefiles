import { DOCUMENTS } from "@/lib/data";

export const dynamic = "force-static";

// Extracted text, row for row with records.json. Loaded after it, so searching
// titles and names never waits for this.
export function GET() {
  return Response.json(
    DOCUMENTS.map((d) => {
      const body = d.pages.map((p) => p.text).join(" ");
      // The description is usually the opening of the excerpt; don't send it twice.
      const lead = d.summary.replace(/…$/, "");
      return lead && !body.includes(lead) ? `${d.summary} ${body}`.trim() : body;
    }),
  );
}

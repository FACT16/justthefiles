import { RELEASE_FILES } from "@/lib/release-files";
import { FILES_ROOT, type FileRow } from "@/lib/search-index";

export const dynamic = "force-static";

export function GET() {
  return Response.json(
    RELEASE_FILES.map(
      (f): FileRow => [
        f.path.slice(FILES_ROOT.length), f.topic, f.releaseDate, f.addedAt, f.rec ?? "", f.title ?? "",
        f.origin ?? "", f.docDate ?? "", f.from ?? "", f.to ?? "", f.pages ?? 0,
      ],
    ),
  );
}

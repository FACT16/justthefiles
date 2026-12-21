// Official digitized imagery, hotlinked from the source archive. Separate from
// lib/api so the gallery (a client component) doesn't pull in the corpus.

import generatedImages from "./generated-images.json";
import { COLLECTIONS } from "./collections";
import type { GalleryImage } from "./types";

const IMAGES = generatedImages as unknown as GalleryImage[];

export function listImagesSync(topic?: string): GalleryImage[] {
  return topic ? IMAGES.filter((i) => i.topics.includes(topic)) : IMAGES;
}

/** Topic slugs that actually have imagery, with counts (for filter chips). */
export function imageTopicsSync(): { slug: string; title: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const img of IMAGES) for (const t of img.topics) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .map(([slug, count]) => ({
      slug,
      title: COLLECTIONS.find((c) => c.slug === slug)?.title ?? slug,
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

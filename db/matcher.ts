import { eq } from "drizzle-orm";
import { db } from "@/db";
import { landmarkAliases } from "@/db/schema";

export function normalize(text: string) {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

// Stage 1: exact alias lookup. Returns a landmark id, or null if unknown.
export async function matchByAlias(text: string) {
  const [row] = await db
    .select()
    .from(landmarkAliases)
    .where(eq(landmarkAliases.alias, normalize(text)));
  return row ? row.landmarkId : null;
}
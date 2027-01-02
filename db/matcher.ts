import { eq } from "drizzle-orm";
import { db } from "@/db";
import { landmarkAliases } from "@/db/schema";
import { classifyLandmark } from "./classifier";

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

// Alias first, then AI. Returns null if the destination is unclear.
export async function resolveLandmark(text: string) {
  const alias = await matchByAlias(text);
  if (alias) return alias;

  try {
    const ai = await classifyLandmark(text);
    console.log("RESOLVE AI", text, ai);
    return !ai.isAmbiguous && ai.confidence >= 0.9 ? ai.landmarkId : null;
  } catch (e) {
    console.error("AI ERROR", e);
    return null;
  }
}
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { landmarkAliases } from "@/db/schema";
import { classifyLandmark } from "./classifier";

export function normalize(text: string) {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

// "Kolkata station" could be Howrah, Sealdah or Chitpur
export function isGenericStation(text: string) {
  const t = text.toLowerCase();
  const generic = /(kolkata|calcutta)/.test(t) && /(station|stn|railway|junction|terminal)/.test(t);
  const specific = /(howrah|howra|hwh|sealdah|sdah|chitpur|koaa)/.test(t);
  return generic && !specific;
}

export async function matchByAlias(text: string) {
  const [row] = await db
    .select()
    .from(landmarkAliases)
    .where(eq(landmarkAliases.alias, normalize(text)));
  return row ? row.landmarkId : null;
}

export async function resolveLandmark(text: string) {
  const alias = await matchByAlias(text);
  if (alias) return alias;
  if (isGenericStation(text)) return null;

  try {
    const ai = await classifyLandmark(text);
    console.log("RESOLVE AI", text, ai);
    return !ai.isAmbiguous && ai.confidence >= 0.9 ? ai.landmarkId : null;
  } catch (e) {
    console.error("AI ERROR", e);
    return null;
  }
}
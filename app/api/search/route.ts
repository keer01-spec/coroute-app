import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { rides, pickupPoints, landmarks } from "@/db/schema";
import { matchByAlias } from "@/db/matcher";
import { classifyLandmark } from "@/db/classifier";
import { scoreRide } from "@/db/ranking";

const CONFIDENT = 0.9;

// "kolkata station" could be Howrah, Sealdah or Chitpur, so always ask the student
function isGenericStation(text: string) {
  const t = text.toLowerCase();
  const generic = /(kolkata|calcutta)/.test(t) && /(station|stn|railway|junction|terminal)/.test(t);
  const specific = /(howrah|howra|hwh|sealdah|sdah|chitpur|koaa)/.test(t);
  return generic && !specific;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const destination = url.searchParams.get("destination") ?? "";
  const pickupName = url.searchParams.get("pickup") ?? "";
  const from = new Date(url.searchParams.get("from") ?? "");
  const until = new Date(url.searchParams.get("until") ?? "");
  const confirmed = url.searchParams.get("confirmed"); // landmark id the student accepted

  if (!destination || isNaN(from.getTime()) || isNaN(until.getTime())) {
    return NextResponse.json({ error: "destination, from and until are required" }, { status: 400 });
  }

  let landmarkId: string | null = null;
  let method = "alias";

  if (confirmed) {
    landmarkId = confirmed;
    method = "confirmed";
  } else {
    // Stage 1: exact alias
    landmarkId = await matchByAlias(destination);

    // Stage 2: AI, only if the alias lookup found nothing
    if (!landmarkId) {
      const ai = await classifyLandmark(destination);
      console.log("MATCH AI", destination, ai);
      if (
        ai.landmarkId &&
        (ai.isAmbiguous || ai.confidence < CONFIDENT || isGenericStation(destination))
      ) {
        const [lm] = await db.select().from(landmarks).where(eq(landmarks.id, ai.landmarkId));
        return NextResponse.json({
          needsConfirmation: true,
          suggestion: { id: ai.landmarkId, name: lm?.name ?? ai.landmarkId },
          confidence: ai.confidence,
        });
      }
      landmarkId = ai.landmarkId;
      method = "ai";
    }
  }

  const points = await db.select().from(pickupPoints);
  const pointByName = new Map(points.map((p) => [p.name.toLowerCase(), p]));
  const wantPoint = pointByName.get(pickupName.toLowerCase()) ?? null;

  const active = await db.select().from(rides).where(eq(rides.status, "active"));
  const want = { landmarkId, departFrom: from, departUntil: until, pickup: wantPoint };

  const results = active
    .map((ride) => {
      const scores = scoreRide(want, {
        landmarkId: ride.landmarkId,
        departFrom: ride.departFrom,
        departUntil: ride.departUntil,
        pickup: pointByName.get(ride.pickupPoint.toLowerCase()) ?? null,
      });
      console.log("SCORES", ride.id, scores);
      return { ride, scores };
    })
    .filter((r) => r.scores.destination > 0 && r.scores.time > 0 && r.ride.departUntil > new Date())
    .sort((a, b) => b.scores.total - a.scores.total);

  return NextResponse.json({ matchedLandmark: landmarkId, method, results });
}
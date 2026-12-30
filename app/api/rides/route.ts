import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { rides } from "@/db/schema";
import { auth } from "@/db/auth";
import { matchByAlias } from "@/db/matcher";
import { classifyLandmark } from "@/db/classifier";

const rideSchema = z.object({
  destination: z.string().min(2),
  pickupPoint: z.string().min(2),
  departFrom: z.coerce.date(),
  departUntil: z.coerce.date(),
  seats: z.coerce.number().int().min(1).max(6),
  totalFare: z.coerce.number().int().positive(),
});

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  const parsed = rideSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
  }

  if (parsed.data.departUntil <= parsed.data.departFrom) {
    return NextResponse.json(
      { error: "End time must be after the start time" },
      { status: 400 }
    );
  }

  let landmarkId = await matchByAlias(parsed.data.destination);
  if (!landmarkId) {
    const ai = await classifyLandmark(parsed.data.destination);
    console.log("POST AI", parsed.data.destination, ai);
    if (ai.landmarkId && !ai.isAmbiguous && ai.confidence >= 0.9) {
      landmarkId = ai.landmarkId;
    }
  }

  const [ride] = await db
    .insert(rides)
    .values({
      ...parsed.data,
      host: session.user.name,
      hostId: session.user.id,
      landmarkId,
    })
    .returning();
  return NextResponse.json(ride, { status: 201 });
}

export async function GET() {
  const all = await db.select().from(rides);
  return NextResponse.json(all);
}
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { rides } from "@/db/schema";
import { auth } from "@/db/auth";
import { resolveLandmark } from "@/db/matcher";
import { isApprovedPickup } from "@/db/pickup";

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
if (!(await isApprovedPickup(parsed.data.pickupPoint))) {
  return NextResponse.json({ error: "Pick an approved pickup point" }, { status: 400 });
}
  const landmarkId = await resolveLandmark(parsed.data.destination);
  if (!landmarkId) {
    return NextResponse.json(
      { error: "Destination unclear. Try e.g. 'Howrah station'." },
      { status: 400 }
    );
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
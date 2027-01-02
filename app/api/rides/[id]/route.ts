import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { rides } from "@/db/schema";
import { auth } from "@/db/auth";
import { resolveLandmark } from "@/db/matcher";
import { isApprovedPickup } from "@/db/pickup";
const editSchema = z.object({
  destination: z.string().min(2),
  pickupPoint: z.string().min(2),
  departFrom: z.coerce.date(),
  departUntil: z.coerce.date(),
  seats: z.coerce.number().int().min(0).max(6),
  totalFare: z.coerce.number().int().positive(),
});

type Params = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Params) {
  const { id } = await params;
  const [ride] = await db
    .select()
    .from(rides)
    .where(eq(rides.id, Number(id)));
  if (!ride) {
    return NextResponse.json({ error: "Ride not found" }, { status: 404 });
  }
  return NextResponse.json(ride);
}

export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  const [ride] = await db
    .select()
    .from(rides)
    .where(eq(rides.id, Number(id)));
  if (!ride) {
    return NextResponse.json({ error: "Ride not found" }, { status: 404 });
  }
  if (ride.hostId !== session.user.id) {
    return NextResponse.json({ error: "Only the host can do this" }, { status: 403 });
  }

  const body = await req.json();

  // Empty body = Cancel button
  if (Object.keys(body).length === 0) {
    const [cancelled] = await db
      .update(rides)
      .set({ status: "cancelled" })
      .where(eq(rides.id, Number(id)))
      .returning();
    return NextResponse.json(cancelled);
  }

  // Otherwise = edit
  const parsed = editSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
  }

  if (parsed.data.departUntil <= parsed.data.departFrom) {
    return NextResponse.json(
      { error: "End time must be after the start time" },
      { status: 400 }
    );
  }

  // Work out the landmark again, in case the destination changed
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

  const [updated] = await db
    .update(rides)
    .set({ ...parsed.data, landmarkId })
    .where(eq(rides.id, Number(id)))
    .returning();
  return NextResponse.json(updated);
}
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { rides, rideRequests } from "@/db/schema";
import { user } from "@/db/auth-schema";
import { auth } from "@/db/auth";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Params) {
  const { id } = await params;
  const rideId = Number(id);

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  const [ride] = await db.select().from(rides).where(eq(rides.id, rideId));
  if (!ride || ride.status !== "active") {
    return NextResponse.json({ error: "Ride not available" }, { status: 404 });
  }
  if (ride.hostId === session.user.id) {
    return NextResponse.json({ error: "You are the host of this ride" }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(rideRequests)
    .where(and(eq(rideRequests.rideId, rideId), eq(rideRequests.userId, session.user.id)));
  if (existing) {
    return NextResponse.json({ error: "You already requested this ride" }, { status: 409 });
  }

  const [created] = await db
    .insert(rideRequests)
    .values({ rideId, userId: session.user.id })
    .returning();
  return NextResponse.json(created, { status: 201 });
}

export async function GET(req: Request, { params }: Params) {
  const { id } = await params;
  const rideId = Number(id);

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  const [ride] = await db.select().from(rides).where(eq(rides.id, rideId));
  if (!ride) {
    return NextResponse.json({ error: "Ride not found" }, { status: 404 });
  }
  if (ride.hostId !== session.user.id) {
    return NextResponse.json({ error: "Only the host can do this" }, { status: 403 });
  }

  const list = await db
    .select({
      id: rideRequests.id,
      status: rideRequests.status,
      name: user.name,
      rollNo: user.rollNo,
    })
    .from(rideRequests)
    .innerJoin(user, eq(rideRequests.userId, user.id))
    .where(eq(rideRequests.rideId, rideId));

  return NextResponse.json({ seats: ride.seats, requests: list });
}
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { rides, rideRequests } from "@/db/schema";
import { user } from "@/db/auth-schema";
import { auth } from "@/db/auth";

type Params = { params: Promise<{ id: string }> };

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

  const isHost = ride.hostId === session.user.id;

  // Approved members of this ride
  const approved = await db
    .select({
      id: user.id,
      name: user.name,
      phone: user.phone,
      rollNo: user.rollNo,
    })
    .from(rideRequests)
    .innerJoin(user, eq(rideRequests.userId, user.id))
    .where(and(eq(rideRequests.rideId, rideId), eq(rideRequests.status, "approved")));

  const isMember = approved.some((m) => m.id === session.user.id);
  if (!isHost && !isMember) {
    return NextResponse.json({ error: "Members only" }, { status: 403 });
  }

  // Host details
  const [host] = ride.hostId
    ? await db
        .select({ id: user.id, name: user.name, phone: user.phone, rollNo: user.rollNo })
        .from(user)
        .where(eq(user.id, ride.hostId))
    : [];

  const riders = approved.length + 1; // approved members + the host
  const perPerson = Math.ceil(ride.totalFare / riders);

  return NextResponse.json({
    ride: {
      id: ride.id,
      destination: ride.destination,
      pickupPoint: ride.pickupPoint,
      departFrom: ride.departFrom,
      departUntil: ride.departUntil,
      totalFare: ride.totalFare,
    },
    host,
    members: approved,
    riders,
    perPerson,
    youAreHost: isHost,
  });
}
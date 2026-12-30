import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { rides, rideRequests, messages } from "@/db/schema";
import { user } from "@/db/auth-schema";
import { auth } from "@/db/auth";

type Params = { params: Promise<{ id: string }> };

async function checkAccess(rideId: number) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { error: NextResponse.json({ error: "Please log in" }, { status: 401 }) };
  }
  const [ride] = await db.select().from(rides).where(eq(rides.id, rideId));
  if (!ride) {
    return { error: NextResponse.json({ error: "Ride not found" }, { status: 404 }) };
  }
  const isHost = ride.hostId === session.user.id;
  let isMember = false;
  if (!isHost) {
    const [row] = await db
      .select()
      .from(rideRequests)
      .where(
        and(
          eq(rideRequests.rideId, rideId),
          eq(rideRequests.userId, session.user.id),
          eq(rideRequests.status, "approved")
        )
      );
    isMember = !!row;
  }
  if (!isHost && !isMember) {
    return { error: NextResponse.json({ error: "Members only" }, { status: 403 }) };
  }
  return { session };
}

export async function GET(req: Request, { params }: Params) {
  const { id } = await params;
  const rideId = Number(id);
  const access = await checkAccess(rideId);
  if (access.error) return access.error;

  const list = await db
    .select({
      id: messages.id,
      body: messages.body,
      createdAt: messages.createdAt,
      name: user.name,
      userId: messages.userId,
    })
    .from(messages)
    .innerJoin(user, eq(messages.userId, user.id))
    .where(eq(messages.rideId, rideId))
    .orderBy(asc(messages.createdAt));

  return NextResponse.json({ me: access.session!.user.id, messages: list });
}

export async function POST(req: Request, { params }: Params) {
  const { id } = await params;
  const rideId = Number(id);
  const access = await checkAccess(rideId);
  if (access.error) return access.error;

  const parsed = z.object({ body: z.string().trim().min(1).max(500) }).safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Message must be 1 to 500 characters" }, { status: 400 });
  }

  const [created] = await db
    .insert(messages)
    .values({ rideId, userId: access.session!.user.id, body: parsed.data.body })
    .returning();
  return NextResponse.json(created, { status: 201 });
}
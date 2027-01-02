import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { auth } from "@/db/auth";

const bodySchema = z.object({ action: z.enum(["approve", "decline"]) });

type Params = { params: Promise<{ id: string; requestId: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const { id, requestId } = await params;
  const rideId = Number(id);
  const reqId = Number(requestId);

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  // The database lock only works inside a transaction on a pooled connection.
  const { Pool } = await import("@neondatabase/serverless");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the ride row. A second approval waits here until the first finishes.
    const rideRes = await client.query(
      "SELECT id, host_id, seats, status FROM rides WHERE id = $1 FOR UPDATE",
      [rideId]
    );
    const ride = rideRes.rows[0];
    if (!ride) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Ride not found" }, { status: 404 });
    }
    if (ride.host_id !== session.user.id) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Only the host can do this" }, { status: 403 });
    }

    const reqRes = await client.query(
      "SELECT id, status FROM ride_requests WHERE id = $1 AND ride_id = $2 FOR UPDATE",
      [reqId, rideId]
    );
    const request = reqRes.rows[0];
    if (!request) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }
    if (request.status !== "pending") {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Already decided" }, { status: 409 });
    }

    if (parsed.data.action === "decline") {
      await client.query("UPDATE ride_requests SET status = 'declined' WHERE id = $1", [reqId]);
      await client.query("COMMIT");
      return NextResponse.json({ status: "declined" });
    }

    // New: a cancelled ride cannot accept riders
    if (ride.status !== "active") {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Ride is cancelled" }, { status: 409 });
    }

    // Approve: check capacity while holding the lock
    if (ride.seats <= 0) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "No seats left" }, { status: 409 });
    }
    await client.query("UPDATE rides SET seats = seats - 1 WHERE id = $1", [rideId]);
    await client.query("UPDATE ride_requests SET status = 'approved' WHERE id = $1", [reqId]);
    await client.query("COMMIT");
    return NextResponse.json({ status: "approved", seatsLeft: ride.seats - 1 });
  } catch (e) {
    await client.query("ROLLBACK");
    console.error("APPROVE ERROR", e);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  } finally {
    client.release();
    await pool.end();
  }
}
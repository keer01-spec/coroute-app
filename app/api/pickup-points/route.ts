import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { pickupPoints } from "@/db/schema";

export async function GET() {
  const points = await db
    .select({ id: pickupPoints.id, name: pickupPoints.name })
    .from(pickupPoints)
    .orderBy(asc(pickupPoints.name));
  return NextResponse.json(points);
}
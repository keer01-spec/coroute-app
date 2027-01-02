import { eq } from "drizzle-orm";
import { db } from "@/db";
import { pickupPoints } from "@/db/schema";

export async function isApprovedPickup(name: string) {
  const [row] = await db.select().from(pickupPoints).where(eq(pickupPoints.name, name));
  return !!row;
}
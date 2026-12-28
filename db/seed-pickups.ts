import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { pickupPoints } from "./schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

// APPROXIMATE coordinates. Replace with real ones from Google Maps.
const points = [
  { name: "Main Gate", lat: 23.8150, lng: 86.4385 },
  { name: "Library", lat: 23.8143, lng: 86.4412 },
  { name: "Hostel Area", lat: 23.8165, lng: 86.4430 },
  { name: "Admin Building", lat: 23.8138, lng: 86.4405 },
];

async function main() {
  for (const p of points) {
    await db.insert(pickupPoints).values(p).onConflictDoNothing();
  }
  console.log("Pickup points seeded!");
}

main();
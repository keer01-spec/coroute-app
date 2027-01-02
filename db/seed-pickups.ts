import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { pickupPoints } from "./schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

const points = [
  { name: "Main Gate", lat: 23.809962, lng: 86.442659 },
  { name: "Library", lat: 23.816195, lng: 86.442262 },
  { name: "Rosaline Hostel", lat: 23.813471, lng: 86.445587 },
  { name: "Ruby Hostel", lat: 23.81391, lng: 86.44441 },
  { name: "Amber Hostel", lat: 23.818845, lng: 86.439592 },
  { name: "Jasper Hostel", lat: 23.816867, lng: 86.441077 },
  { name: "Oval Ground", lat: 23.814125, lng: 86.441286 },
  { name: "NLHC", lat: 23.816512, lng: 86.439475 },
  { name: "Diamond Hostel", lat: 23.815588, lng: 86.440519 },
  { name: "Penman Auditorium", lat: 23.815176, lng: 86.441201 },
  { name: "Opal Hostel", lat: 23.815738, lng: 86.441784 },
  { name: "Aquamarine Hostel", lat: 23.819589, lng: 86.435627 },
  { name: "SAC", lat: 23.817266, lng: 86.437447 },
  { name: "NAC", lat: 23.812475, lng: 86.439711 },
];

async function main() {
  for (const p of points) {
    await db.insert(pickupPoints).values(p).onConflictDoNothing();
  }
  console.log("Pickup points seeded!");
}

main();
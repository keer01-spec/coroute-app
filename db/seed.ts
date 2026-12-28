import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { landmarks, landmarkAliases } from "./schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

const data = [
  {
    id: "LM_CCU",
    name: "Netaji Subhas Chandra Bose International Airport",
    aliases: [
      "kolkata airport",
      "ccu",
      "nscbi airport",
      "netaji subhas chandra bose airport",
      "netaji subhas chandra bose international airport",
      "dumdum airport",
      "dum dum airport",
    ],
  },
  {
    id: "LM_HWH",
    name: "Howrah Junction Railway Station",
    aliases: ["howrah", "howrah station", "hwh", "howrah junction"],
  },
  {
    id: "LM_SDAH",
    name: "Sealdah Railway Station",
    aliases: ["sealdah", "sealdah station", "sdah"],
  },
  {
    id: "LM_KOAA",
    name: "Kolkata Railway Station (Chitpur)",
    aliases: ["kolkata station", "chitpur", "kolkata railway station", "koaa"],
  },
  {
    id: "LM_DHN",
    name: "Dhanbad Junction Railway Station",
    aliases: ["dhanbad", "dhanbad station", "dhn", "dhanbad junction", "railway station dhanbad"],
  },
];

async function main() {
  for (const lm of data) {
    await db
      .insert(landmarks)
      .values({ id: lm.id, name: lm.name })
      .onConflictDoNothing();
    for (const alias of lm.aliases) {
      await db
        .insert(landmarkAliases)
        .values({ landmarkId: lm.id, alias })
        .onConflictDoNothing();
    }
  }
  console.log("Seeded!");
}

main();
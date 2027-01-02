import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/db/auth";
import { matchByAlias, isGenericStation } from "@/db/matcher";
import { classifyLandmark } from "@/db/classifier";
import { scoreRide } from "@/db/ranking";

const fixtures = [
  { text: "CCU", type: "known alias", expected: "LM_CCU" },
  { text: "Netaji Bose airport", type: "unseen alias", expected: "LM_CCU" },
  { text: "Howrah rail stn", type: "unseen alias", expected: "LM_HWH" },
  { text: "Kolkata station", type: "ambiguous", expected: "ask student" },
  { text: "somewhere nice", type: "not a landmark", expected: "no match" },
];

async function withAI(text: string) {
  const alias = await matchByAlias(text);
  if (alias) return alias;
  if (isGenericStation(text)) return "ask student";
  const ai = await classifyLandmark(text);
  if (ai.isAmbiguous || (ai.landmarkId && ai.confidence < 0.9)) return "ask student";
  return ai.landmarkId ?? "no match";
}

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  const matching = [];
  for (const f of fixtures) {
    const aliasOnly = (await matchByAlias(f.text)) ?? "no match";
    const aiAssisted = await withAI(f.text);
    matching.push({ ...f, aliasOnly, aiAssisted, pass: aiAssisted === f.expected });
  }

  const gate = { lat: 23.815, lng: 86.4385 };
  const ride = (from: string, until: string) => ({
    landmarkId: "LM_CCU",
    departFrom: new Date(`2027-01-10T${from}:00`),
    departUntil: new Date(`2027-01-10T${until}:00`),
    pickup: gate,
  });
  const want = ride("17:00", "18:00");

  return NextResponse.json({
    matching,
    ranking: {
      studentWants: "17:00-18:00",
      compatible_1730_1830: scoreRide(want, ride("17:30", "18:30")),
      incompatible_2000_2100: scoreRide(want, ride("20:00", "21:00")),
    },
  });
}
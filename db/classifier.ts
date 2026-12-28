import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { db } from "@/db";
import { landmarks } from "@/db/schema";

const answerSchema = z.object({
  landmarkId: z.string().nullable(),
  confidence: z.number().min(0).max(1),
  isAmbiguous: z.boolean(),
});

export async function classifyLandmark(text: string) {
  const list = await db.select().from(landmarks);

  const { object } = await generateObject({
    model: google("gemini-3.5-flash-lite"),
    schema: answerSchema,
    prompt: `A student typed a travel destination: "${text}".
Pick which landmark from this list it refers to. Landmarks:
${list.map((l) => `${l.id}: ${l.name}`).join("\n")}

Rules:
- If none of them fits, set landmarkId to null and confidence to 0.
- If the text could reasonably refer to two or more landmarks (for example a generic city name plus the word station, which could be Howrah, Sealdah or Chitpur), set isAmbiguous to true and confidence to at most 0.6.
- Only give confidence above 0.9 when the text clearly names one landmark, even with spelling mistakes or abbreviations.

Only use ids from the list.`,
  });

  // Safety: ignore any id that is not in our list
  const valid = list.some((l) => l.id === object.landmarkId);
  return valid ? object : { landmarkId: null, confidence: 0, isAmbiguous: false };
}
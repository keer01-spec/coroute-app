import { NextResponse } from "next/server";
import { classifyLandmark } from "@/db/classifier";

export async function GET(req: Request) {
  const text = new URL(req.url).searchParams.get("text") ?? "";
  if (!text) {
    return NextResponse.json({ error: "text is required" }, { status: 400 });
  }
  const result = await classifyLandmark(text);
  console.log("AI CLASSIFY", text, result);
  return NextResponse.json(result);
}
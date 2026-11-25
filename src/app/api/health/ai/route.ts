import { NextResponse } from "next/server";
import { getAIClient, AI_MODEL } from "@/lib/ai/client";

export async function POST() {
  // This endpoint is only for local development.
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "Not available." },
      { status: 404 }
    );
  }

  try {
    const response = await  getAIClient().models.generateContent({
      model: AI_MODEL,
      contents:
        "Reply with exactly this sentence: StudySpark AI connection works.",
    });

    return NextResponse.json({
      status: "connected",
      model: AI_MODEL,
      response: response.text,
    });
  } catch (error) {
    console.error("AI connection test failed:", error);

    return NextResponse.json(
      {
        status: "error",
        message: "AI connection failed. Check your key and model.",
      },
      { status: 500 }
    );
  }
}
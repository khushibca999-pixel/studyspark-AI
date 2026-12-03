import { GoogleGenAI } from "@google/genai";

export const AI_MODEL =
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing.");
  }

  return new GoogleGenAI({ apiKey });
}
import { GoogleGenAI } from "@google/genai";
import { AI_MODEL } from "./client";

let geminiClient: GoogleGenAI | null = null;

export class GeminiError extends Error {
  status: number;
  retryable: boolean;

  constructor(message: string, status: number, retryable: boolean) {
    super(message);
    this.name = "GeminiError";
    this.status = status;
    this.retryable = retryable;
  }
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing from environment variables.",
    );
  }

  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 30000,
        retryOptions: {
          attempts: 1,
        },
      },
    });
  }

  return geminiClient;
}

function getErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== "object") {
    return undefined;
  }

  const errorObject = error as Record<string, unknown>;

  // Accept only valid HTTP error status codes.
  if (
    typeof errorObject.status === "number" &&
    errorObject.status >= 400 &&
    errorObject.status <= 599
  ) {
    return errorObject.status;
  }

  if (
    typeof errorObject.code === "number" &&
    errorObject.code >= 400 &&
    errorObject.code <= 599
  ) {
    return errorObject.code;
  }

  if (typeof errorObject.message === "string") {
    try {
      const parsed = JSON.parse(errorObject.message);
      const nested = parsed?.error;

      if (
        typeof nested?.code === "number" &&
        nested.code >= 400 &&
        nested.code <= 599
      ) {
        return nested.code;
      }
    } catch {
      // The message wasn't JSON.
    }

    const match = errorObject.message.match(
      /\b(400|401|403|404|408|429|500|502|503|504)\b/,
    );

    if (match) {
      return Number(match[1]);
    }
  }

  return undefined;
}

function isRetryableStatus(status?: number) {
  return status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504;
}

function getFriendlyError(status?: number): string {
  if (status === 429) {
    return "The AI service is receiving too many requests. Please wait a little and try again.";
  }

  if (status === 503 || status === 502 || status === 500) {
    return "The AI service is temporarily busy. Please try again in a little while.";
  }

  if (status === 504) {
    return "The AI request took too long. Please try again.";
  }

  if (status === 400) {
    return "The AI couldn't process this request. Please check your content and try again.";
  }

  if (status === 403) {
    return "The AI service rejected this request. Please check your API configuration.";
  }

  return "Something went wrong while generating your explanation.";
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateExplanation(prompt: string) {
  const ai = getGeminiClient();

  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: prompt,
        config: {
          temperature: 0.4,
          maxOutputTokens: 8192,
        },
      });

      const generatedText = response.text;

      if (!generatedText?.trim()) {
        throw new GeminiError(
          "The AI returned an empty explanation. Please try again.",
          500,
          false,
        );
      }

      return generatedText;
    } catch (error) {
      // Don't retry our own errors
      if (error instanceof GeminiError) {
        throw error;
      }

      const status = getErrorStatus(error);
      const retryable = isRetryableStatus(status);

      const errorObject =
        error && typeof error === "object"
          ? (error as Record<string, unknown>)
          : {};

      console.error("Gemini request failed:", {
        attempt,
        status,
        retryable,
        errorName:
          error instanceof Error ? error.name : "Unknown",
        errorMessage:
          error instanceof Error ? error.message : String(error),
        originalStatus: errorObject.status,
        originalCode: errorObject.code,
        originalCause: errorObject.cause,
      });

      if (retryable && attempt < maxAttempts) {
        // Wait 1 second before the single retrying.
        await wait(attempt * 1000);
        continue;
      }

      throw new GeminiError(
        getFriendlyError(status),
        status ?? 500,
        retryable,
      );
    }
  }

  throw new GeminiError(
    "The AI service is temporarily unavailable. Please try again.",
    503,
    true,
  );
}

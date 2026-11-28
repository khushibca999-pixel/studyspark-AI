
import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { explanationInputSchema } from "@/lib/validations/ai";
import {
  buildExplanationPrompt,
  type CustomTemplateRow,
} from "@/lib/ai/explanation-prompt";

import {
  generateExplanation,
  GeminiError,
} from "@/lib/ai/gemini";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    // 1. Authenticate the user
    const supabase = await createClient();

    const { data: authData, error: authError } =
      await supabase.auth.getClaims();

    const userId = authData?.claims?.sub;

    if (authError || !userId) {
      return NextResponse.json(
        { error: "You must be logged in to generate explanations." },
        { status: 401 },
      );
    }

    // 2. Validate the request
    const body = await request.json();
    const validation = explanationInputSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid explanation request.",
          details: z.treeifyError(validation.error),
        },
        { status: 400 },
      );
    }

    const input = validation.data;

    // 3. Retrieve the selected custom template, if applicable
    let customTemplate: CustomTemplateRow | undefined;

    if (input.mode === "custom" && input.customTemplateId) {
      const { data, error } = await supabase
        .from("ai_custom_templates")
        .select(
          "id, name, description, instructions, knowledge_level, depth, include_examples, include_practice, include_visuals",
        )
        .eq("id", input.customTemplateId)
        .eq("user_id", userId)
        .single();

      if (error || !data) {
        return NextResponse.json(
          { error: "Custom template not found." },
          { status: 404 },
        );
      }

      customTemplate = data;
    }

    // 4. Build the prompt
    const prompt = buildExplanationPrompt(input, customTemplate);

    // 5. Generate the explanation
    const explanation = await generateExplanation(prompt);

    // 6. Return the result
    return NextResponse.json({
      success: true,
      explanation,
      mode: input.mode,
      generatedAt: new Date().toISOString(),
    });
  } 
  
  
  catch (error) {

    console.error("Explanation generation error:", error);

    if (
      error instanceof Error &&
      error.message.includes("GEMINI_API_KEY")
    ) {
      return NextResponse.json(
        {
          error: "AI service is not configured correctly.",
        },
        { status: 503 },
      );
    }

    if (error instanceof GeminiError) {
      const httpStatus =
        Number.isInteger(error.status) &&
        error.status >= 400 &&
        error.status <= 599
          ? error.status
          : 502;

      return NextResponse.json(
        {
          error: error.message,
          retryable: error.retryable,
        },
        { status: httpStatus },
      );
    }

    return NextResponse.json(
      {
        error:
          "Something went wrong while generating the explanation. Please try again.",
      },
      { status: 500 },
    );
  }

}

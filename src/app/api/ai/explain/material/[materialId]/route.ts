
import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { explanationInputSchema } from "@/lib/validations/ai";
import {
  buildExplanationPrompt,
  type CustomTemplateRow,
} from "@/lib/ai/explanation-prompt";
import { generateExplanation } from "@/lib/ai/gemini";

type RouteContext = {
  params: Promise<{ materialId: string }>;
};

export const runtime = "nodejs";

export async function POST(request: Request, context: RouteContext) {
  try {
    const supabase = await createClient();

    const { data: authData, error: authError } =
      await supabase.auth.getClaims();

    const userId = authData?.claims?.sub;

    if (authError || !userId) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 },
      );
    }

    const { materialId } = await context.params;

    const { data: material, error: materialError } = await supabase
      .from("materials")
      .select(
        "id, title, material_type, content, subject_id, topic_id, processing_status",
      )
      .eq("id", materialId)
      .eq("user_id", userId)
      .single();

    if (materialError || !material) {
      return NextResponse.json(
        { error: "Material not found." },
        { status: 404 },
      );
    }

    if (material.processing_status !== "completed") {
      return NextResponse.json(
        { error: "This material is not ready for explanation." },
        { status: 409 },
      );
    }

    if (!material.content?.trim()) {
      return NextResponse.json(
        { error: "This material does not contain readable text." },
        { status: 422 },
      );
    }

    const body = await request.json();

    // The server supplies the source content. The client cannot replace it.
    const validation = explanationInputSchema.safeParse({
      ...body,
      sourceContent: material.content,
      materialId: material.id,
    });

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid explanation settings.",
          details: z.treeifyError(validation.error),
        },
        { status: 400 },
      );
    }

    const input = validation.data;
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

    const prompt = buildExplanationPrompt(input, customTemplate);
    const explanation = await generateExplanation(prompt);

    return NextResponse.json({
      success: true,
      explanation,
      material: {
        id: material.id,
        title: material.title,
        materialType: material.material_type,
        subjectId: material.subject_id,
        topicId: material.topic_id,
      },
      mode: input.mode,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Material explanation error:", error);

    if (
      error instanceof Error &&
      error.message.includes("GEMINI_API_KEY")
    ) {
      return NextResponse.json(
        { error: "AI service is not configured correctly." },
        { status: 503 },
      );
    }

    return NextResponse.json(
      { error: "Unable to generate an explanation from this material." },
      { status: 500 },
    );
  }
}

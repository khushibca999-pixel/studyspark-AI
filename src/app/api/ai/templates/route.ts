
import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import {
  customTemplateSchema,
  duplicateTemplateSchema,
} from "@/lib/validations/ai";
import {
  PRESET_TEMPLATES,
  TEMPLATE_CATEGORIES,
  getPresetTemplate,
} from "@/lib/ai/template-library";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data: authData, error: authError } =
      await supabase.auth.getClaims();

    const userId = authData?.claims?.sub;

    if (authError || !userId) {
      return NextResponse.json(
        { error: "You must be logged in to access templates." },
        { status: 401 },
      );
    }

    const { data: customTemplates, error } = await supabase
      .from("ai_custom_templates")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Fetching custom templates failed:", error);

      return NextResponse.json(
        { error: "Unable to load your templates." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      presets: PRESET_TEMPLATES,
      categories: TEMPLATE_CATEGORIES,
      customTemplates: customTemplates ?? [],
    });
  } catch (error) {
    console.error("Templates GET error:", error);

    return NextResponse.json(
      { error: "Something went wrong while loading templates." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const { data: authData, error: authError } =
      await supabase.auth.getClaims();

    const userId = authData?.claims?.sub;

    if (authError || !userId) {
      return NextResponse.json(
        { error: "You must be logged in to manage templates." },
        { status: 401 },
      );
    }

    const body = await request.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid template request." },
        { status: 400 },
      );
    }

    // Create a new custom template
    if (body.action === "create") {
      const validation = customTemplateSchema.safeParse(body);

      if (!validation.success) {
        return NextResponse.json(
          {
            error: "Invalid custom template.",
            details: validation.error.issues,
          },
          { status: 400 },
        );
      }

      const template = validation.data;

      const { data, error } = await supabase
        .from("ai_custom_templates")
        .insert({
          user_id: userId,
          name: template.name,
          description: template.description,
          category: template.category,
          instructions: template.instructions,
          knowledge_level: template.knowledgeLevel,
          depth: template.depth,
          include_examples: template.includeExamples,
          include_practice: template.includePractice,
          include_visuals: template.includeVisuals,
          source_template_id: null,
        })
        .select()
        .single();

      if (error) {
        console.error("Creating custom template failed:", error);

        return NextResponse.json(
          { error: "Unable to create your template." },
          { status: 500 },
        );
      }

      return NextResponse.json(
        {
          success: true,
          template: data,
        },
        { status: 201 },
      );
    }

    // Duplicate an existing preset as a custom template
    if (body.action === "duplicate") {
      const validation = duplicateTemplateSchema.safeParse(body);

      if (!validation.success) {
        return NextResponse.json(
          {
            error: "Invalid duplicate-template request.",
            details: validation.error.issues,
          },
          { status: 400 },
        );
      }

      const { sourceTemplateId, name } = validation.data;
      const source = getPresetTemplate(sourceTemplateId);

      if (!source) {
        return NextResponse.json(
          { error: "Preset template not found." },
          { status: 404 },
        );
      }

      const { data, error } = await supabase
        .from("ai_custom_templates")
        .insert({
          user_id: userId,
          name: name ?? `${source.name} (Copy)`,
          description: source.description,
          category: source.category,
          instructions: source.instructions,
          knowledge_level: "beginner",
          depth: "balanced",
          include_examples: true,
          include_practice: false,
          include_visuals: false,
          source_template_id: source.id,
        })
        .select()
        .single();

      if (error) {
        console.error("Duplicating preset failed:", error);

        return NextResponse.json(
          { error: "Unable to duplicate this template." },
          { status: 500 },
        );
      }

      return NextResponse.json(
        {
          success: true,
          template: data,
        },
        { status: 201 },
      );
    }

    return NextResponse.json(
      {
        error: 'Action must be either "create" or "duplicate".',
      },
      { status: 400 },
    );
  } catch (error) {
    console.error("Templates POST error:", error);

    return NextResponse.json(
      { error: "Something went wrong while managing templates." },
      { status: 500 },
    );
  }
}

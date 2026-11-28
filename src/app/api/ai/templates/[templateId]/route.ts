import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

import {
  updateCustomTemplateSchema,
} from "@/lib/validations/ai";

import {
  getPresetTemplate,
} from "@/lib/ai/template-library";

type RouteContext = {
  params: Promise<{
    templateId: string;
  }>;
};

async function getAuthenticatedSupabase() {
  const supabase = await createClient();

  const { data, error } =
    await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    return null;
  }

  return {
    supabase,
    userId: data.claims.sub,
  };
}

// =========================================================
// GET: GET ONE CUSTOM TEMPLATE
// =========================================================

export async function GET(
  _request: Request,
  context: RouteContext,
) {
  const auth = await getAuthenticatedSupabase();

  if (!auth) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401 },
    );
  }

  const { templateId } = await context.params;

  // Pre-made templates are public and immutable.
  const preset = getPresetTemplate(templateId);

  if (preset) {
    return NextResponse.json({
      template: preset,
      type: "preset",
    });
  }

  const { data, error } = await auth.supabase
    .from("ai_custom_templates")
    .select("*")
    .eq("id", templateId)
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (error) {
    console.error("Template fetch error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve template." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Template not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    template: data,
    type: "custom",
  });
}

// =========================================================
// PATCH: UPDATE ONE CUSTOM TEMPLATE
// =========================================================

export async function PATCH(
  request: Request,
  context: RouteContext,
) {
  const auth = await getAuthenticatedSupabase();

  if (!auth) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401 },
    );
  }

  const { templateId } = await context.params;

  // Never allow editing system presets.
  if (getPresetTemplate(templateId)) {
    return NextResponse.json(
      { error: "Pre-made templates cannot be edited directly." },
      { status: 403 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request." },
      { status: 400 },
    );
  }

  const result =
    updateCustomTemplateSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      {
        error: "Invalid template update.",
        details: z.treeifyError(result.error),
      },
      { status: 400 },
    );
  }

  if (Object.keys(result.data).length === 0) {
    return NextResponse.json(
      { error: "No changes provided." },
      { status: 400 },
    );
  }

  const updateData = {
    ...(result.data.name !== undefined && {
      name: result.data.name,
    }),

    ...(result.data.description !== undefined && {
      description: result.data.description,
    }),

    ...(result.data.category !== undefined && {
      category: result.data.category,
    }),

    ...(result.data.instructions !== undefined && {
      instructions: result.data.instructions,
    }),

    ...(result.data.knowledgeLevel !== undefined && {
      knowledge_level: result.data.knowledgeLevel,
    }),

    ...(result.data.depth !== undefined && {
      depth: result.data.depth,
    }),

    ...(result.data.includeExamples !== undefined && {
      include_examples: result.data.includeExamples,
    }),

    ...(result.data.includePractice !== undefined && {
      include_practice: result.data.includePractice,
    }),

    ...(result.data.includeVisuals !== undefined && {
      include_visuals: result.data.includeVisuals,
    }),
  };

  const { data, error } = await auth.supabase
    .from("ai_custom_templates")
    .update(updateData)
    .eq("id", templateId)
    .eq("user_id", auth.userId)
    .select()
    .maybeSingle();

  if (error) {
    console.error("Template update error:", error);

    return NextResponse.json(
      { error: "Unable to update template." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Template not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    template: data,
  });
}

// =========================================================
// DELETE: DELETE ONE CUSTOM TEMPLATE
// =========================================================

export async function DELETE(
  _request: Request,
  context: RouteContext,
) {
  const auth = await getAuthenticatedSupabase();

  if (!auth) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401 },
    );
  }

  const { templateId } = await context.params;

  // System templates cannot be deleted.
  if (getPresetTemplate(templateId)) {
    return NextResponse.json(
      { error: "Pre-made templates cannot be deleted." },
      { status: 403 },
    );
  }

  const { data, error } = await auth.supabase
    .from("ai_custom_templates")
    .delete()
    .eq("id", templateId)
    .eq("user_id", auth.userId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Template delete error:", error);

    return NextResponse.json(
      { error: "Unable to delete template." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Template not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    success: true,
    message: "Template deleted successfully.",
  });
}

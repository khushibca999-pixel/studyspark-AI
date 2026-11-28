
import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

const saveExplanationSchema = z.object({
  title: z.string().trim().min(2).max(120),
  content: z.string().trim().min(1).max(50000),
  generatedAt: z.iso.datetime().nullable().optional(),
  subjectId: z.uuid().nullable().optional(),
  topicId: z.uuid().nullable().optional(),
  materialId: z.uuid().nullable().optional(),
});

export async function POST(request: Request) {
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

    const body = await request.json();
    const validation = saveExplanationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid note data.",
          details: z.flattenError(validation.error),
        },
        { status: 400 },
      );
    }

    const input = validation.data;

    // Verify that the linked material belongs to this user.
    if (input.materialId) {
      const { data: material, error } = await supabase
        .from("materials")
        .select("id, subject_id, topic_id")
        .eq("id", input.materialId)
        .eq("user_id", userId)
        .single();

      if (error || !material) {
        return NextResponse.json(
          { error: "Material not found." },
          { status: 404 },
        );
      }

      if (
        input.subjectId &&
        input.subjectId !== material.subject_id
      ) {
        return NextResponse.json(
          { error: "The selected subject does not match the material." },
          { status: 400 },
        );
      }

      if (
        input.topicId &&
        input.topicId !== material.topic_id
      ) {
        return NextResponse.json(
          { error: "The selected topic does not match the material." },
          { status: 400 },
        );
      }
    }

    const { data: note, error: insertError } = await supabase
      .from("notes")
      .insert({
        user_id: userId,
        title: input.title,
        content: input.content,
        generated_at: input.generatedAt ?? null,
        subject_id: input.subjectId ?? null,
        topic_id: input.topicId ?? null,
        material_id: input.materialId ?? null,
      })
      .select(
        "id, title, content, subject_id, topic_id, material_id, created_at, generated_at",
      )
      .single();

    if (insertError) {
      console.error("Save explanation note error:", insertError);

      return NextResponse.json(
        { error: "Unable to save this explanation as a note." },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Explanation saved to Notes.",
        note,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Save explanation error:", error);

    return NextResponse.json(
      { error: "Something went wrong while saving the explanation." },
      { status: 500 },
    );
  }
}

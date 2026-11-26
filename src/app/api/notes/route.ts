
import { NextRequest, NextResponse } from "next/server";

import {
  createNoteSchema,
} from "@/lib/validations/notes";

import {
  getAuthenticatedUser,
  validateNoteRelations,
} from "@/lib/notes/server";

export async function GET(request: NextRequest) {
  const { supabase, userId } = await getAuthenticatedUser();

  if (!userId) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401 }
    );
  }

  const searchParams = request.nextUrl.searchParams;

  const subjectId = searchParams.get("subjectId");
  const topicId = searchParams.get("topicId");

  let query = supabase
    .from("notes")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (subjectId) {
    query = query.eq("subject_id", subjectId);
  }

  if (topicId) {
    query = query.eq("topic_id", topicId);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Fetch notes error:", error.message);

    return NextResponse.json(
      { error: "Unable to load notes." },
      { status: 500 }
    );
  }

  return NextResponse.json({ notes: data });
}

export async function POST(request: NextRequest) {
  const { supabase, userId } = await getAuthenticatedUser();

  if (!userId) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401 }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsed = createNoteSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid note data.",
        details: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const {
    title,
    content,
    subjectId,
    topicId,
    materialId,
  } = parsed.data;

  const relationCheck = await validateNoteRelations(
    supabase,
    userId,
    { subjectId, topicId, materialId }
  );

  if (!relationCheck.valid) {
    return NextResponse.json(
      { error: relationCheck.message },
      { status: 400 }
    );
  }

  const { data: note, error } = await supabase
    .from("notes")
    .insert({
      user_id: userId,
      title,
      content,
      subject_id: subjectId,
      topic_id: topicId,
      material_id: materialId,
    })
    .select("*")
    .single();

  if (error) {
    console.error("Create note error:", error.message);

    return NextResponse.json(
      { error: "Unable to save note." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      message: "Note created successfully.",
      note,
    },
    { status: 201 }
  );
}

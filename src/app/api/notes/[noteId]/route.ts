
import { NextRequest, NextResponse } from "next/server";

import {
  noteIdSchema,
  updateNoteSchema,
} from "@/lib/validations/notes";

import {
  getAuthenticatedUser,
  validateNoteRelations,
} from "@/lib/notes/server";

type RouteContext = {
  params: Promise<{
    noteId: string;
  }>;
};

export async function GET(
  _request: NextRequest,
  { params }: RouteContext
) {
  const { noteId } = await params;

  if (!noteIdSchema.safeParse(noteId).success) {
    return NextResponse.json(
      { error: "Invalid note ID." },
      { status: 400 }
    );
  }

  const { supabase, userId } = await getAuthenticatedUser();

  if (!userId) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401 }
    );
  }

  const { data: note, error } = await supabase
    .from("notes")
    .select("*")
    .eq("id", noteId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to load note." },
      { status: 500 }
    );
  }

  if (!note) {
    return NextResponse.json(
      { error: "Note not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ note });
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  const { noteId } = await params;

  if (!noteIdSchema.safeParse(noteId).success) {
    return NextResponse.json(
      { error: "Invalid note ID." },
      { status: 400 }
    );
  }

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

  const parsed = updateNoteSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid note data.",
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
    .update({
      title,
      content,
      subject_id: subjectId,
      topic_id: topicId,
      material_id: materialId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", noteId)
    .eq("user_id", userId)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("Update note error:", error.message);

    return NextResponse.json(
      { error: "Unable to update note." },
      { status: 500 }
    );
  }

  if (!note) {
    return NextResponse.json(
      { error: "Note not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Note updated successfully.",
    note,
  });
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  const { noteId } = await params;

  if (!noteIdSchema.safeParse(noteId).success) {
    return NextResponse.json(
      { error: "Invalid note ID." },
      { status: 400 }
    );
  }

  const { supabase, userId } = await getAuthenticatedUser();

  if (!userId) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401 }
    );
  }

  const { data: note, error } = await supabase
    .from("notes")
    .delete()
    .eq("id", noteId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Delete note error:", error.message);

    return NextResponse.json(
      { error: "Unable to delete note." },
      { status: 500 }
    );
  }

  if (!note) {
    return NextResponse.json(
      { error: "Note not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Note deleted successfully.",
  });
}

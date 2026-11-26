
import { createClient } from "@/lib/supabase/server";

export async function getAuthenticatedUser() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  const userId = data?.claims?.sub;

  if (error || typeof userId !== "string" || !userId) {
    return {
      supabase,
      userId: null,
    };
  }

  return {
    supabase,
    userId,
  };
}

type NoteRelations = {
  subjectId: string | null;
  topicId: string | null;
  materialId: string | null;
};

export async function validateNoteRelations(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  relations: NoteRelations
) {
  const { subjectId, topicId, materialId } = relations;

  // A topic must always belong to the selected subject.
  if (topicId && !subjectId) {
    return {
      valid: false,
      message: "Select a subject before selecting a topic.",
    };
  }

  // Verify subject ownership.
  if (subjectId) {
    const { data, error } = await supabase
      .from("subjects")
      .select("id")
      .eq("id", subjectId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) {
      return {
        valid: false,
        message: "Selected subject was not found.",
      };
    }
  }

  // Verify topic belongs to selected subject and user.
  if (topicId) {
    const { data, error } = await supabase
      .from("topics")
      .select("id")
      .eq("id", topicId)
      .eq("subject_id", subjectId!)
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) {
      return {
        valid: false,
        message: "Selected topic does not belong to this subject.",
      };
    }
  }

  // Verify material ownership.
  if (materialId) {
    const { data, error } = await supabase
      .from("materials")
      .select("id")
      .eq("id", materialId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) {
      return {
        valid: false,
        message: "Selected material was not found.",
      };
    }
  }

  return {
    valid: true,
    message: null,
  };
}

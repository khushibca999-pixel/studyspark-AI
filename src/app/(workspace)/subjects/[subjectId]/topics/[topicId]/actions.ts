
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

const uuidSchema = z.uuid();

type RevisionActionResult = {
  success: boolean;
  message: string;
};

export async function addTopicToRevision(
  subjectId: string,
  topicId: string
): Promise<RevisionActionResult> {
  if (
    !uuidSchema.safeParse(subjectId).success ||
    !uuidSchema.safeParse(topicId).success
  ) {
    return { success: false, message: "Invalid topic information." };
  }

  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    return { success: false, message: "Please log in again." };
  }

  // Verify that this topic belongs to this user and subject.
  const { data: topic, error: topicError } = await supabase
    .from("topics")
    .select("id, subject_id")
    .eq("id", topicId)
    .eq("subject_id", subjectId)
    .eq("user_id", userId)
    .maybeSingle();

  if (topicError || !topic) {
    return { success: false, message: "Topic could not be verified." };
  }

  // Insert a new record or reactivate an existing one.
  // Existing revision history is preserved.
  const { error: revisionError } = await supabase
    .from("revision_topics")
    .upsert(
      {
        user_id: userId,
        topic_id: topic.id,
        subject_id: topic.subject_id,
        is_active: true,
      },
      {
        onConflict: "user_id,topic_id",
      }
    );

  if (revisionError) {
    console.error("Add topic to revision failed:", revisionError.message);
    return {
      success: false,
      message: "Unable to add this topic to Revision. Please try again.",
    };
  }

  revalidatePath(`/subjects/${subjectId}/topics/${topicId}`);

  return { success: true, message: "Topic added to Revision." };
}

export async function removeTopicFromRevision(
  subjectId: string,
  topicId: string
): Promise<RevisionActionResult> {
  if (
    !uuidSchema.safeParse(subjectId).success ||
    !uuidSchema.safeParse(topicId).success
  ) {
    return { success: false, message: "Invalid topic information." };
  }

  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    return { success: false, message: "Please log in again." };
  }

  const { error } = await supabase
    .from("revision_topics")
    .update({ is_active: false })
    .eq("user_id", userId)
    .eq("topic_id", topicId);

  if (error) {
    console.error("Remove topic from revision failed:", error.message);
    return {
      success: false,
      message: "Unable to remove this topic. Please try again.",
    };
  }

  revalidatePath(`/subjects/${subjectId}/topics/${topicId}`);

  return { success: true, message: "Topic removed from Revision." };
}

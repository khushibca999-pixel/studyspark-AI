"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

const revisionTopicSchema = z.object({
  revisionTopicId: z.uuid(),
  subjectId: z.uuid(),
  topicId: z.uuid(),
});

async function getAuthenticatedUser() {
  const supabase = await createClient();

  const { data: claimsData, error } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (error || !userId) {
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

export async function restoreArchivedTopic(
  revisionTopicId: string,
  subjectId: string,
  topicId: string
) {
  const validation = revisionTopicSchema.safeParse({
    revisionTopicId,
    subjectId,
    topicId,
  });

  if (!validation.success) {
    return {
      success: false,
      message: "Invalid topic information.",
    };
  }

  const { supabase, userId } = await getAuthenticatedUser();

  if (!userId) {
    return {
      success: false,
      message: "Please log in again.",
    };
  }

  const { data, error } = await supabase
    .from("revision_topics")
    .update({ is_active: true })
    .eq("id", validation.data.revisionTopicId)
    .eq("user_id", userId)
    .eq("topic_id", validation.data.topicId)
    .eq("subject_id", validation.data.subjectId)
    .eq("is_active", false)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Restore archived topic failed:", error.message);

    return {
      success: false,
      message: "Unable to restore this topic. Please try again.",
    };
  }

  if (!data) {
    return {
      success: false,
      message: "This topic was not found in your archived list.",
    };
  }

  revalidatePath("/revision");
  revalidatePath("/revision/archived");
  revalidatePath(`/subjects/${subjectId}/topics/${topicId}`);

  return {
    success: true,
    message: "Topic restored successfully.",
  };
}

export async function permanentlyDeleteArchivedTopic(
  revisionTopicId: string,
  subjectId: string,
  topicId: string
) {
  const validation = revisionTopicSchema.safeParse({
    revisionTopicId,
    subjectId,
    topicId,
  });

  if (!validation.success) {
    return {
      success: false,
      message: "Invalid topic information.",
    };
  }

  const { supabase, userId } = await getAuthenticatedUser();

  if (!userId) {
    return {
      success: false,
      message: "Please log in again.",
    };
  }

  const { data, error } = await supabase
    .from("revision_topics")
    .delete()
    .eq("id", validation.data.revisionTopicId)
    .eq("user_id", userId)
    .eq("topic_id", validation.data.topicId)
    .eq("subject_id", validation.data.subjectId)
    .eq("is_active", false)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Permanent revision topic deletion failed:", error.message);

    return {
      success: false,
      message: "Unable to permanently delete this topic. Please try again.",
    };
  }

  if (!data) {
    return {
      success: false,
      message: "Archived topic not found.",
    };
  }

  revalidatePath("/revision");
  revalidatePath("/revision/archived");
  revalidatePath("/revision/history");
  revalidatePath(`/subjects/${subjectId}/topics/${topicId}`);

  return {
    success: true,
    message: "Archived topic and its revision history deleted permanently.",
  };
}
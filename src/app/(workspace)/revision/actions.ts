
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

const reviewSchema = z.object({
  revisionTopicId: z.uuid(),
  confidence: z.enum(["again", "hard", "good", "easy"]),
});

export async function completeRevisionSession(
  revisionTopicId: string,
  confidence: "again" | "hard" | "good" | "easy"
) {
  const validation = reviewSchema.safeParse({
    revisionTopicId,
    confidence,
  });

  if (!validation.success) {
    return {
      success: false,
      message: "Invalid review information.",
    };
  }

  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    return {
      success: false,
      message: "Please log in again to continue.",
    };
  }

  const { data, error } = await supabase.rpc(
    "complete_revision_session",
    {
      p_revision_topic_id: validation.data.revisionTopicId,
      p_confidence: validation.data.confidence,
    }
  );

  if (error) {
    console.error("Revision session failed:", error.message);

    return {
      success: false,
      message: "Unable to save your review. Please try again.",
    };
  }

  if (!data || data.length === 0) {
    return {
      success: false,
      message: "No revision schedule was returned. Please try again.",
    };
  }

  revalidatePath("/revision");

  return {
    success: true,
    message: "Review saved successfully!",
    nextReviewDate: data[0].next_review_date,
    intervalDays: data[0].interval_days,
    reviewCount: data[0].review_count,
  };
}

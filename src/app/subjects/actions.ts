"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import {
  subjectSchema,
  topicSchema,
} from "@/lib/validations/subjects";


// ==========================================
// HELPER: VERIFY THE LOGGED-IN USER
// ==========================================

async function getAuthenticatedUser() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  const userId = data?.claims?.sub;

  if (error || !userId) {
    redirect("/auth/login");
  }

  return {
    supabase,
    userId: String(userId),
  };
}


// ==========================================
// HELPER: READ FORM TEXT
// ==========================================

function getText(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}


// ==========================================
// 1. CREATE SUBJECT
// ==========================================

export async function createSubjectAction(formData: FormData) {
  const parsed = subjectSchema.safeParse({
    name: getText(formData, "name"),
    description: getText(formData, "description"),
    color: getText(formData, "color"),
  });

  if (!parsed.success) {
    redirect(
      "/subjects?error=" +
        encodeURIComponent(parsed.error.issues[0].message)
    );
  }

  const { supabase, userId } = await getAuthenticatedUser();

  const { error } = await supabase
    .from("subjects")
    .insert({
      ...parsed.data,
      user_id: userId,
    });

  if (error) {
    console.error("Create subject error:", error.message);

    redirect(
      "/subjects?error=" +
        encodeURIComponent("Unable to create subject. Please try again.")
    );
  }

  revalidatePath("/subjects");

  redirect(
    "/subjects?success=" +
      encodeURIComponent("Subject created successfully.")
  );
}


// ==========================================
// 2. UPDATE SUBJECT
// ==========================================

export async function updateSubjectAction(formData: FormData) {
  const subjectId = getText(formData, "subject_id");

  const parsed = subjectSchema.safeParse({
    name: getText(formData, "name"),
    description: getText(formData, "description"),
    color: getText(formData, "color"),
  });

  if (!subjectId) {
    redirect("/subjects?error=Invalid%20subject");
  }

  if (!parsed.success) {
    redirect(
      `/subjects?error=${encodeURIComponent(parsed.error.issues[0].message)}`
    );
  }

  const { supabase, userId } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("subjects")
    .update({
      ...parsed.data,
      updated_at: new Date().toISOString(),
    })
    .eq("id", subjectId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Update subject error:", error?.message);

    redirect(
      "/subjects?error=" +
        encodeURIComponent("Subject could not be updated.")
    );
  }

  revalidatePath("/subjects");
  revalidatePath(`/subjects/${subjectId}`);

  redirect(
    `/subjects?success=${encodeURIComponent("Subject updated successfully.")}`
  );
}


// ==========================================
// 3. DELETE SUBJECT
// ==========================================

export async function deleteSubjectAction(formData: FormData) {
  const subjectId = getText(formData, "subject_id");

  if (!subjectId) {
    redirect("/subjects?error=Invalid%20subject");
  }

  const { supabase, userId } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("subjects")
    .delete()
    .eq("id", subjectId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Delete subject error:", error?.message);

    redirect(
      "/subjects?error=" +
        encodeURIComponent("Subject could not be deleted.")
    );
  }

  revalidatePath("/subjects");

  redirect(
    "/subjects?success=" +
      encodeURIComponent("Subject and its topics deleted successfully.")
  );
}


// ==========================================
// 4. CREATE TOPIC
// ==========================================

export async function createTopicAction(formData: FormData) {
  const subjectId = getText(formData, "subject_id");

  const parsed = topicSchema.safeParse({
    name: getText(formData, "name"),
    description: getText(formData, "description"),
    subject_id: subjectId,
  });

  if (!parsed.success) {
    redirect(
      `/subjects/${encodeURIComponent(subjectId)}?error=${encodeURIComponent(parsed.error.issues[0].message)}`
    );
  }

  const { supabase, userId } = await getAuthenticatedUser();

  // Confirm that this subject belongs to the current user.

  const { data: subject, error: subjectError } = await supabase
    .from("subjects")
    .select("id")
    .eq("id", subjectId)
    .eq("user_id", userId)
    .maybeSingle();

  if (subjectError || !subject) {
    redirect("/subjects?error=Subject%20not%20found");
  }

  const { error } = await supabase
    .from("topics")
    .insert({
      name: parsed.data.name,
      description: parsed.data.description,
      subject_id: subjectId,
      user_id: userId,
    });

  if (error) {
    console.error("Create topic error:", error.message);

    redirect(
      `/subjects/${subjectId}?error=${encodeURIComponent("Unable to create topic.")}`
    );
  }

  revalidatePath(`/subjects/${subjectId}`);

  redirect(
    `/subjects/${subjectId}?success=${encodeURIComponent("Topic created successfully.")}`
  );
}


// ==========================================
// 5. UPDATE TOPIC
// ==========================================

export async function updateTopicAction(formData: FormData) {
  const topicId = getText(formData, "topic_id");
  const subjectId = getText(formData, "subject_id");

  const parsed = topicSchema.safeParse({
    name: getText(formData, "name"),
    description: getText(formData, "description"),
    subject_id: subjectId,
  });

  if (!topicId || !parsed.success) {
    redirect(
      `/subjects/${encodeURIComponent(subjectId)}?error=` +
        encodeURIComponent(
          parsed.success ? "Invalid topic." : parsed.error.issues[0].message
        )
    );
  }

  const { supabase, userId } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("topics")
    .update({
      name: parsed.data.name,
      description: parsed.data.description,
      updated_at: new Date().toISOString(),
    })
    .eq("id", topicId)
    .eq("subject_id", subjectId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Update topic error:", error?.message);

    redirect(
      `/subjects/${subjectId}?error=${encodeURIComponent("Topic could not be updated.")}`
    );
  }

  revalidatePath(`/subjects/${subjectId}`);

  redirect(
    `/subjects/${subjectId}?success=${encodeURIComponent("Topic updated successfully.")}`
  );
}


// ==========================================
// 6. DELETE TOPIC
// ==========================================

export async function deleteTopicAction(formData: FormData) {
  const topicId = getText(formData, "topic_id");
  const subjectId = getText(formData, "subject_id");

  if (!topicId || !subjectId) {
    redirect("/subjects?error=Invalid%20topic");
  }

  const { supabase, userId } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("topics")
    .delete()
    .eq("id", topicId)
    .eq("subject_id", subjectId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Delete topic error:", error?.message);

    redirect(
      `/subjects/${subjectId}?error=${encodeURIComponent("Topic could not be deleted.")}`
    );
  }

  revalidatePath(`/subjects/${subjectId}`);

  redirect(
    `/subjects/${subjectId}?success=${encodeURIComponent("Topic deleted successfully.")}`
  );
}
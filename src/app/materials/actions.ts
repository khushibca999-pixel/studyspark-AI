"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";


export async function deleteMaterialAction(formData: FormData) {
  const materialId = formData.get("material_id");

  if (
    typeof materialId !== "string" ||
    !materialId
  ) {
    redirect("/materials?error=Invalid%20material");
  }

  const supabase = await createClient();

  // Verify user

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect("/auth/login");
  }


  // Fetch material belonging to this user only

  const { data: material, error: fetchError } =
    await supabase
      .from("materials")
      .select("id, storage_path")
      .eq("id", materialId)
      .eq("user_id", userId)
      .maybeSingle();

  if (fetchError || !material) {
    redirect(
      "/materials?error=" +
        encodeURIComponent("Material not found.")
    );
  }


  // Delete original PDF if one exists

  if (material.storage_path) {
    const { error: storageError } =
      await supabase.storage
        .from("study-materials")
        .remove([material.storage_path]);

    if (storageError) {
      console.error("Storage delete error:", storageError.message);

      redirect(
        "/materials?error=" +
          encodeURIComponent("Unable to delete the original PDF.")
      );
    }
  }


  // Delete database record

  const { error: deleteError } =
    await supabase
      .from("materials")
      .delete()
      .eq("id", materialId)
      .eq("user_id", userId);

  if (deleteError) {
    console.error("Material delete error:", deleteError.message);

    redirect(
      "/materials?error=" +
        encodeURIComponent("Unable to delete material.")
    );
  }


  revalidatePath("/materials");
  revalidatePath("/subjects");

  redirect(
    "/materials?success=" +
      encodeURIComponent("Material deleted successfully.")
  );
}
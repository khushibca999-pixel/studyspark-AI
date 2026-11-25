import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

import { createClient } from "@/lib/supabase/server";
import { extractPDFText } from "@/lib/pdf/extract-text";

import {
  materialTitleSchema,
  materialTextSchema,
  materialSubjectSchema,
  materialTopicSchema,
  MAX_PDF_SIZE,
} from "@/lib/validations/materials";

export const runtime = "nodejs";


export async function POST(request: Request) {
  try {
    // =========================================
    // 1. VERIFY AUTHENTICATION
    // =========================================

    const supabase = await createClient();

    const { data: claimsData, error: authError } =
      await supabase.auth.getClaims();

    const userId = claimsData?.claims?.sub;

    if (authError || !userId) {
      return NextResponse.json(
        { error: "Please log in to save materials." },
        { status: 401 }
      );
    }


    // =========================================
    // 2. READ FORM DATA
    // =========================================

    const formData = await request.formData();

    const type = formData.get("type");
    const title = formData.get("title");
    const subjectId = formData.get("subjectId");
    const topicId = formData.get("topicId") || "";
    const text = formData.get("text") || "";


    // =========================================
    // 3. VALIDATE BASIC FIELDS
    // =========================================

    const titleResult = materialTitleSchema.safeParse(title);

    const subjectResult =
      materialSubjectSchema.safeParse(subjectId);

    const topicResult =
      materialTopicSchema.safeParse(topicId);

    if (!titleResult.success) {
      return NextResponse.json(
        { error: titleResult.error.issues[0].message },
        { status: 400 }
      );
    }

    if (!subjectResult.success) {
      return NextResponse.json(
        { error: "Please select a valid subject." },
        { status: 400 }
      );
    }

    if (!topicResult.success) {
      return NextResponse.json(
        { error: "Please select a valid topic." },
        { status: 400 }
      );
    }

    if (type !== "text" && type !== "pdf") {
      return NextResponse.json(
        { error: "Unsupported material type." },
        { status: 400 }
      );
    }


    // =========================================
    // 4. VERIFY SUBJECT OWNERSHIP
    // =========================================

    const { data: subject, error: subjectError } =
      await supabase
        .from("subjects")
        .select("id")
        .eq("id", subjectId)
        .eq("user_id", userId)
        .maybeSingle();

    if (subjectError || !subject) {
      return NextResponse.json(
        { error: "Subject not found." },
        { status: 404 }
      );
    }


    // =========================================
    // 5. VERIFY TOPIC OWNERSHIP IF SELECTED
    // =========================================

    if (topicId) {
      const { data: topic, error: topicError } =
        await supabase
          .from("topics")
          .select("id")
          .eq("id", topicId)
          .eq("subject_id", subjectId)
          .eq("user_id", userId)
          .maybeSingle();

      if (topicError || !topic) {
        return NextResponse.json(
          { error: "Selected topic does not belong to this subject." },
          { status: 400 }
        );
      }
    }


    // =========================================
    // 6. TEXT MATERIAL
    // =========================================

    if (type === "text") {
      const textResult =
        materialTextSchema.safeParse(text);

      if (!textResult.success) {
        return NextResponse.json(
          { error: textResult.error.issues[0].message },
          { status: 400 }
        );
      }

      const { data: material, error } =
        await supabase
          .from("materials")
          .insert({
            user_id: userId,
            subject_id: subjectId,
            topic_id: topicId || null,
            title: titleResult.data,
            material_type: "text",
            content: textResult.data,
            processing_status: "completed",
          })
          .select("id")
          .single();

      if (error || !material) {
        console.error("Text material save error:", error?.message);

        return NextResponse.json(
          { error: "Unable to save text material." },
          { status: 500 }
        );
      }

      return NextResponse.json(
        {
          success: true,
          materialId: material.id,
          message: "Text material saved successfully.",
        },
        { status: 201 }
      );
    }


    // =========================================
    // 7. PDF VALIDATION
    // =========================================

    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select a PDF file." },
        { status: 400 }
      );
    }

    if (file.size <= 0) {
      return NextResponse.json(
        { error: "The selected file is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_PDF_SIZE) {
      return NextResponse.json(
        { error: "PDF size cannot exceed 5 MB." },
        { status: 400 }
      );
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      return NextResponse.json(
        { error: "Only PDF files are supported." },
        { status: 400 }
      );
    }


    // =========================================
    // 8. CHECK PDF FILE SIGNATURE
    // =========================================

    const fileBuffer = new Uint8Array(
      await file.arrayBuffer()
    );

    const signature = new TextDecoder().decode(
      fileBuffer.slice(0, 5)
    );

    if (signature !== "%PDF-") {
      return NextResponse.json(
        { error: "The uploaded file is not a valid PDF." },
        { status: 400 }
      );
    }


    // =========================================
    // 9. EXTRACT PDF TEXT
    // =========================================

    let extracted;

    try {
      extracted = await extractPDFText(fileBuffer);
    } catch (extractionError) {
      const message =
        extractionError instanceof Error
          ? extractionError.message
          : "PDF text extraction failed.";

      return NextResponse.json(
        { error: message },
        { status: 422 }
      );
    }


    // =========================================
    // 10. UPLOAD PDF TO PRIVATE STORAGE
    // =========================================

    const fileId = randomUUID();

    const storagePath = `${userId}/${fileId}.pdf`;

    const { error: uploadError } =
      await supabase.storage
        .from("study-materials")
        .upload(storagePath, fileBuffer, {
          contentType: "application/pdf",
          upsert: false,
        });

    if (uploadError) {
      console.error("PDF storage error:", uploadError.message);

      return NextResponse.json(
        { error: "Unable to upload PDF file." },
        { status: 500 }
      );
    }


    // =========================================
    // 11. SAVE MATERIAL METADATA
    // =========================================

    const { data: material, error: insertError } =
      await supabase
        .from("materials")
        .insert({
          user_id: userId,
          subject_id: subjectId,
          topic_id: topicId || null,
          title: titleResult.data,
          material_type: "pdf",
          content: extracted.text,
          storage_path: storagePath,
          original_file_name: file.name.slice(0, 255),
          file_size_bytes: file.size,
          page_count: extracted.totalPages,
          processing_status: "completed",
        })
        .select("id")
        .single();


    // =========================================
    // 12. CLEAN UP IF DATABASE INSERT FAILS
    // =========================================

    if (insertError || !material) {
      console.error("Material insert error:", insertError?.message);

      await supabase.storage
        .from("study-materials")
        .remove([storagePath]);

      return NextResponse.json(
        { error: "PDF uploaded, but material could not be saved." },
        { status: 500 }
      );
    }


    // =========================================
    // 13. SUCCESS
    // =========================================

    return NextResponse.json(
      {
        success: true,
        materialId: material.id,
        pageCount: extracted.totalPages,
        message: "PDF uploaded and text extracted successfully.",
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Materials API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while saving your material." },
      { status: 500 }
    );
  }
}
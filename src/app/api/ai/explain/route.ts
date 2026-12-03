
import { NextResponse } from "next/server";
import { z } from "zod";
import { extractText, getDocumentProxy } from "unpdf";

import { createClient } from "@/lib/supabase/server";
import { explanationInputSchema } from "@/lib/validations/ai";
import {
  buildExplanationPrompt,
  type CustomTemplateRow,
} from "@/lib/ai/explanation-prompt";
import {
  generateExplanation,
  GeminiError,
} from "@/lib/ai/gemini";

export const runtime = "nodejs";

const MAX_PDF_SIZE = 10 * 1024 * 1024;
const MAX_SOURCE_LENGTH = 100_000;

export async function POST(request: Request) {
  try {
    // 1. Authenticate the user
    const supabase = await createClient();
    const { data: authData, error: authError } =
      await supabase.auth.getClaims();

    const userId = authData?.claims?.sub;

    if (authError || !userId) {
      return NextResponse.json(
        { error: "You must be logged in to generate explanations." },
        { status: 401 },
      );
    }

    // 2. Read pasted text and optional PDF
    const formData = await request.formData();
    const payload = formData.get("payload");
    const pdfFile = formData.get("file");

    if (typeof payload !== "string") {
      return NextResponse.json(
        { error: "Invalid explanation request." },
        { status: 400 },
      );
    }

    let body: unknown;

    try {
      body = JSON.parse(payload);
    } catch {
      return NextResponse.json(
        { error: "Invalid explanation request data." },
        { status: 400 },
      );
    }

    if (!body || typeof body !== "object" || !("sourceContent" in body)) {
      return NextResponse.json(
        { error: "Invalid explanation request data." },
        { status: 400 },
      );
    }

    const requestBody = body as Record<string, unknown>;
    const pastedContent =
      typeof requestBody.sourceContent === "string"
        ? requestBody.sourceContent.trim()
        : "";

    let pdfContent = "";

    // 3. Extract text from an optional PDF
    if (pdfFile instanceof File && pdfFile.size > 0) {
      if (pdfFile.size > MAX_PDF_SIZE) {
        return NextResponse.json(
          { error: "PDF must be smaller than 10 MB." },
          { status: 400 },
        );
      }

      if (
        pdfFile.type !== "application/pdf" &&
        !pdfFile.name.toLowerCase().endsWith(".pdf")
      ) {
        return NextResponse.json(
          { error: "Please upload a valid PDF file." },
          { status: 400 },
        );
      }

      const bytes = new Uint8Array(await pdfFile.arrayBuffer());
      const pdf = await getDocumentProxy(bytes);
      const result = await extractText(pdf, { mergePages: true });

      pdfContent = result.text.trim();

      if (!pdfContent) {
        return NextResponse.json(
          {
            error:
              "No readable text was found in this PDF. It may be a scanned document.",
          },
          { status: 400 },
        );
      }
    }

    // 4. Combine PDF text and pasted text
    const combinedContent = [
      pastedContent,
      pdfContent
        ? `PDF STUDY MATERIAL:\n${pdfContent}`
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    if (!combinedContent) {
      return NextResponse.json(
        { error: "Please paste study material or upload a PDF." },
        { status: 400 },
      );
    }

    if (combinedContent.length > MAX_SOURCE_LENGTH) {
      return NextResponse.json(
        {
          error:
            "Your combined study material is too long. Please use a shorter PDF or paste less text. Maximum: 100,000 characters.",
        },
        { status: 400 },
      );
    }

    // 5. Validate the complete request
    const validation = explanationInputSchema.safeParse({
      ...requestBody,
      sourceContent: combinedContent,
    });

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid explanation request.",
          details: z.treeifyError(validation.error),
        },
        { status: 400 },
      );
    }

    const input = validation.data;

    // 6. Retrieve the selected custom template, if applicable
    let customTemplate: CustomTemplateRow | undefined;

    if (input.mode === "custom" && input.customTemplateId) {
      const { data, error } = await supabase
        .from("ai_custom_templates")
        .select(
          "id, name, description, instructions, knowledge_level, depth, include_examples, include_practice, include_visuals",
        )
        .eq("id", input.customTemplateId)
        .eq("user_id", userId)
        .single();

      if (error || !data) {
        return NextResponse.json(
          { error: "Custom template not found." },
          { status: 404 },
        );
      }

      customTemplate = data;
    }

    // 7. Build prompt and generate explanation
    const prompt = buildExplanationPrompt(input, customTemplate);
    const explanation = await generateExplanation(prompt);

    return NextResponse.json({
      success: true,
      explanation,
      mode: input.mode,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Explanation generation error:", error);

    if (
      error instanceof Error &&
      error.message.includes("GEMINI_API_KEY")
    ) {
      return NextResponse.json(
        { error: "AI service is not configured correctly." },
        { status: 503 },
      );
    }

    if (error instanceof GeminiError) {
      const httpStatus =
        Number.isInteger(error.status) &&
        error.status >= 400 &&
        error.status <= 599
          ? error.status
          : 502;

      return NextResponse.json(
        {
          error: error.message,
          retryable: error.retryable,
        },
        { status: httpStatus },
      );
    }

    return NextResponse.json(
      {
        error:
          "Something went wrong while generating the explanation. Please try again.",
      },
      { status: 500 },
    );
  }
}

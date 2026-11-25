import { extractText } from "unpdf";

import {
  MAX_PDF_PAGES,
  MAX_EXTRACTED_TEXT,
} from "@/lib/validations/materials";

export type PDFExtractionResult = {
  text: string;
  totalPages: number;
};

export async function extractPDFText(
  fileBuffer: Uint8Array
): Promise<PDFExtractionResult> {
  const result = await extractText(fileBuffer, {
    mergePages: true,
  });

  const text =
    typeof result.text === "string"
      ? result.text
      : result.text;

  const cleanedText = text.trim();

  if (result.totalPages <= 0) {
    throw new Error("The PDF contains no readable pages.");
  }

  if (result.totalPages > MAX_PDF_PAGES) {
    throw new Error(
      `PDF exceeds the ${MAX_PDF_PAGES}-page limit.`
    );
  }

  if (cleanedText.length < 20) {
    throw new Error(
      "No readable text found. This may be a scanned PDF. Please paste the text manually."
    );
  }

  if (cleanedText.length > MAX_EXTRACTED_TEXT) {
    throw new Error(
      "Extracted text is too large. Please upload a smaller document."
    );
  }

  return {
    text: cleanedText,
    totalPages: result.totalPages,
  };
}
import { z } from "zod";

export const materialTitleSchema = z
  .string()
  .trim()
  .min(2, "Title must contain at least 2 characters.")
  .max(120, "Title cannot exceed 120 characters.");

export const materialTextSchema = z
  .string()
  .trim()
  .min(20, "Study material must contain at least 20 characters.")
  .max(500000, "Text is too long. Maximum 500,000 characters.");

export const materialSubjectSchema = z
  .string()
  .uuid("Please select a valid subject.");

export const materialTopicSchema = z
  .string()
  .uuid("Please select a valid topic.")
  .or(z.literal(""));

export const MAX_PDF_SIZE = 5 * 1024 * 1024; // 5 MB

export const MAX_PDF_PAGES = 50;

export const MAX_EXTRACTED_TEXT = 500000;
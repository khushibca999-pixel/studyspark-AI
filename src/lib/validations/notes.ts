
import { z } from "zod";

const optionalUuid = z
  .union([z.uuid(), z.literal(""), z.null()])
  .optional()
  .transform((value) => value || null);

export const createNoteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must contain at least 2 characters.")
    .max(120, "Title cannot exceed 120 characters."),

  content: z
    .string()
    .trim()
    .min(1, "Note content cannot be empty.")
    .max(50000, "Content cannot exceed 50,000 characters."),

  subjectId: optionalUuid,
  topicId: optionalUuid,
  materialId: optionalUuid,
});

export const updateNoteSchema = createNoteSchema;

export const noteIdSchema = z.uuid("Invalid note ID.");

export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;

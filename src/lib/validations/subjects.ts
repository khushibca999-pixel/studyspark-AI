import { z } from "zod";

export const subjectColors = [
  "#762b3d",
  "#c66a7d",
  "#7754c8",
  "#26845a",
  "#d97706",
  "#2563eb",
  "#db4777",
  "#0891b2",
] as const;

export const subjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Subject name must contain at least 2 characters.")
    .max(60, "Subject name cannot exceed 60 characters."),

  description: z
    .string()
    .trim()
    .max(300, "Description cannot exceed 300 characters."),

  color: z.enum(subjectColors),
});

export const topicSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Topic name must contain at least 2 characters.")
    .max(60, "Topic name cannot exceed 60 characters."),

  description: z
    .string()
    .trim()
    .max(300, "Description cannot exceed 300 characters."),

  subject_id: z.string().uuid("Invalid subject."),
});

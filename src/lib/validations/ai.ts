import { z } from "zod";

const optionalUuid = z
  .uuid()
  .nullable()
  .optional()
  .transform((value) => value ?? null);

export const explanationModeSchema = z.enum([
  "auto",
  "preset",
  "custom",
  "none",
]);

export const sourceModeSchema = z.enum([
  "provided_only",
  "verify",
  "research",
]);

export const knowledgeLevelSchema = z.enum([
  "beginner",
  "intermediate",
  "advanced",
  "expert",
]);

export const explanationDepthSchema = z.enum([
  "short",
  "balanced",
  "detailed",
  "comprehensive",
]);


export const explanationInputSchema = z
.object({
  mode: explanationModeSchema.default("auto"),

  templateIds: z
    .array(z.string().min(1).max(100))
    .max(3)
    .default([]),

  customTemplateId: optionalUuid,

  userRequest: z.string().trim().max(5000).default(""),

  sourceContent: z
    .string()
    .trim()
    .min(1, "Please provide content to explain.")
    .max(100000, "Content is too large."),

  sourceMode: sourceModeSchema.default("provided_only"),

  knowledgeLevel: knowledgeLevelSchema.default("beginner"),

  depth: explanationDepthSchema.default("balanced"),

  language: z.string().trim().min(2).max(50).default("English"),

  includeExamples: z.boolean().default(true),
  includePractice: z.boolean().default(false),
  includeVisuals: z.boolean().default(false),

  materialId: optionalUuid,
})

.superRefine((data, ctx) => {
  if (data.mode === "preset" && data.templateIds.length === 0) {
    ctx.addIssue({
      code: "custom",
      message: "Select at least one preset template.",
      path: ["templateIds"],
    });
  }

  if (data.mode === "custom" && !data.customTemplateId) {
    ctx.addIssue({
      code: "custom",
      message: "Select a custom template.",
      path: ["customTemplateId"],
    });
  }

  if (new Set(data.templateIds).size !== data.templateIds.length) {
    ctx.addIssue({
      code: "custom",
      message: "A preset template cannot be selected more than once.",
      path: ["templateIds"],
    });
  }
});


export const customTemplateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Template name must contain at least 2 characters.")
    .max(100),

  description: z
    .string()
    .trim()
    .max(500)
    .default(""),

  category: z
    .string()
    .trim()
    .min(2)
    .max(50),

  instructions: z
    .string()
    .trim()
    .min(20, "Please provide more detailed instructions.")
    .max(12000),

  knowledgeLevel: knowledgeLevelSchema.default("beginner"),

  depth: explanationDepthSchema.default("balanced"),

  includeExamples: z.boolean().default(true),

  includePractice: z.boolean().default(false),

  includeVisuals: z.boolean().default(false),
});

export const updateCustomTemplateSchema =
  customTemplateSchema.partial();

export const duplicateTemplateSchema = z.object({
  sourceTemplateId: z
    .string()
    .min(1)
    .max(100),

  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .optional(),
});

export type ExplanationInput = z.infer<
  typeof explanationInputSchema
>;

export type CustomTemplateInput = z.infer<
  typeof customTemplateSchema
>;

export type UpdateCustomTemplateInput = z.infer<
  typeof updateCustomTemplateSchema
>;

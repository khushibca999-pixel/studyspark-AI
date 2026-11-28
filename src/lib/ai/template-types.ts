export type TemplateCategory =
  | "learning"
  | "technical"
  | "practical"
  | "research"
  | "visual"
  | "data"
  | "reasoning"
  | "revision"
  | "application"
  | "skills"
  | "general";

export type PresetTemplate = {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  purpose: string;
  inputTypes: string[];
  userGoals: string[];
  selectionKeywords: string[];
  instructions: string;
  outputSections: string[];
  optionalSections: string[];
  combinationRules: string[];
  version: number;
};

export type CustomTemplate = {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: string;
  instructions: string;
  knowledge_level: string;
  depth: string;
  include_examples: boolean;
  include_practice: boolean;
  include_visuals: boolean;
  source_template_id: string | null;
  created_at: string;
  updated_at: string;
};

export type TemplatePreference = {
  knowledgeLevel:
    | "beginner"
    | "intermediate"
    | "advanced"
    | "expert";

  depth:
    | "short"
    | "balanced"
    | "detailed"
    | "comprehensive";

  includeExamples: boolean;
  includePractice: boolean;
  includeVisuals: boolean;
};

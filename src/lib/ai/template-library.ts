import type {
  PresetTemplate,
  TemplateCategory,
} from "./template-types";

type TemplateDefinition = Omit<
  PresetTemplate,
  "version"
>;

const createTemplate = (
  template: TemplateDefinition,
): PresetTemplate => ({
  ...template,
  version: 1,
});

export const PRESET_TEMPLATES: PresetTemplate[] = [

  // ========================================================
  // LEARNING
  // ========================================================

  createTemplate({
    id: "learn.complete_notes",
    name: "Complete Learning Notes",
    category: "learning",
    description:
      "Create comprehensive, organized notes from source material.",
    purpose:
      "Transform material into complete, understandable study notes.",
    inputTypes: [
      "text",
      "pdf",
      "documents",
      "books",
      "lectures",
      "articles",
      "mixed content",
    ],
    userGoals: [
      "study",
      "organize",
      "understand",
      "revise",
    ],
    selectionKeywords: [
      "complete notes",
      "detailed notes",
      "study notes",
      "chapter notes",
      "organize this material",
    ],
    instructions: `
Analyze the source structure, topics, concepts, definitions,
processes, examples, formulas, facts and relationships.

Create comprehensive notes organized into logical headings
and subheadings.

Explain important concepts instead of merely listing them.
Preserve qualifications, exceptions and important details.
Consolidate repetition without losing meaning.

Include definitions, processes, relationships, examples,
important facts and key takeaways.

Add revision questions only when useful or requested.

Do not introduce unsupported information.
Adapt the structure to the actual content.
`,
    outputSections: [
      "Overview",
      "Organized Notes",
      "Key Concepts",
      "Definitions",
      "Processes and Relationships",
      "Examples",
      "Key Takeaways",
    ],
    optionalSections: [
      "Revision Questions",
      "Common Misunderstandings",
      "Formulas",
    ],
    combinationRules: [
      "Can combine with learn.beginner for difficult concepts.",
      "Can combine with revision.exam for exam preparation.",
    ],
  }),

  createTemplate({
    id: "learn.beginner",
    name: "Explain from Zero",
    category: "learning",
    description:
      "Teach unfamiliar concepts using simple, progressive explanations.",
    purpose:
      "Help a learner understand a concept without assuming prior knowledge.",
    inputTypes: [
      "concepts",
      "text",
      "technical material",
      "academic content",
      "questions",
    ],
    userGoals: [
      "beginner understanding",
      "learn from scratch",
      "understand difficult topics",
    ],
    selectionKeywords: [
      "from zero",
      "from scratch",
      "beginner",
      "simple language",
      "explain simply",
      "easy explanation",
    ],
    instructions: `
Teach as a patient expert.

Identify prerequisites and unfamiliar terminology.

Start with the basic idea and explain why it matters.
Build progressively from simple to complex.

Explain how and why it works.
Use an analogy when useful, and explain its limitations.
Provide concrete examples.
Connect the concept to practical situations.

Identify common misunderstandings.

Finish with a concise summary and a small understanding
check when appropriate.

Do not oversimplify in a way that becomes inaccurate.
`,
    outputSections: [
      "What Is It?",
      "Why It Matters",
      "Prerequisites",
      "Simple Explanation",
      "How It Works",
      "Example",
      "Practical Use",
      "Summary",
    ],
    optionalSections: [
      "Analogy",
      "Common Misunderstandings",
      "Understanding Check",
    ],
    combinationRules: [
      "Can combine with tech.code_explainer.",
      "Can combine with learn.deep_dive when more depth is requested.",
    ],
  }),

  createTemplate({
    id: "learn.deep_dive",
    name: "Deep Concept Explanation",
    category: "learning",
    description:
      "Explore underlying mechanisms, principles and relationships.",
    purpose:
      "Develop thorough conceptual understanding.",
    inputTypes: [
      "concepts",
      "theories",
      "academic content",
      "technical material",
    ],
    userGoals: [
      "deep understanding",
      "advanced learning",
      "conceptual mastery",
    ],
    selectionKeywords: [
      "deep dive",
      "in depth",
      "underlying mechanism",
      "thorough explanation",
      "why and how",
    ],
    instructions: `
Analyze foundational principles, context, assumptions,
mechanisms, relationships, implications and limitations.

Explain the concept's meaning, foundation and internal
mechanism.

Explain why components exist and how they interact.
Describe cause-effect relationships.
Connect related concepts.
Use examples, diagrams or equations when appropriate.
Discuss exceptions, limitations and unresolved questions.

Distinguish established facts from interpretations.

Avoid irrelevant advanced detail.
`,
    outputSections: [
      "Core Concept",
      "Foundations",
      "Mechanism",
      "Relationships",
      "Examples",
      "Applications",
      "Limitations",
      "Synthesis",
    ],
    optionalSections: [
      "Historical Context",
      "Advanced Details",
      "Debates",
      "Visual Model",
    ],
    combinationRules: [
      "Can combine with learn.beginner if prerequisites need teaching.",
    ],
  }),

  createTemplate({
    id: "learn.quick",
    name: "Quick Understanding",
    category: "learning",
    description:
      "Give a concise explanation focused on the essential idea.",
    purpose:
      "Provide fast understanding without unnecessary detail.",
    inputTypes: [
      "concepts",
      "questions",
      "short text",
      "definitions",
    ],
    userGoals: [
      "quick understanding",
      "short explanation",
      "fast learning",
    ],
    selectionKeywords: [
      "quickly",
      "short explanation",
      "briefly",
      "in short",
      "quick summary",
    ],
    instructions: `
Identify the core idea, essential facts and reasoning.

Explain the topic in a concise, accurate manner.

Include one useful example when appropriate.
Explain why it matters or where it is used.
Finish with the key takeaway.

Do not remove essential qualifications merely to make
the answer shorter.
`,
    outputSections: [
      "Core Idea",
      "Essential Explanation",
      "Example",
      "Key Takeaway",
    ],
    optionalSections: [
      "Practical Use",
    ],
    combinationRules: [
      "Usually works alone.",
    ],
  }),

  // ========================================================
  // TECHNICAL
  // ========================================================

  createTemplate({
    id: "tech.code_explainer",
    name: "Code & Programming Explainer",
    category: "technical",
    description:
      "Explain code, syntax, execution flow and programming concepts.",
    purpose:
      "Help learners understand how code works and why it is written that way.",
    inputTypes: [
      "code",
      "programming tutorials",
      "repositories",
      "snippets",
      "technical text",
    ],
    userGoals: [
      "understand code",
      "learn programming",
      "understand logic",
      "debug understanding",
    ],
    selectionKeywords: [
      "explain code",
      "line by line",
      "programming",
      "function",
      "component",
      "syntax",
      "code logic",
    ],
    instructions: `
Identify language, purpose, inputs, outputs, variables,
data structures, functions, control flow, dependencies,
side effects and relevant framework behavior.

Explain overall purpose first.

Follow execution flow.
Explain important blocks and syntax.
Explain data flow and how components interact.
Explain why the code works this way.
Use an example execution when useful.

Identify potential problems only when supported.
Do not rewrite code unless requested.
Do not invent missing files or runtime behavior.
`,
    outputSections: [
      "Purpose",
      "Overall Flow",
      "Important Components",
      "Execution",
      "Data Flow",
      "Example",
      "Key Concepts",
    ],
    optionalSections: [
      "Potential Issues",
      "Improvements",
      "Related Concepts",
    ],
    combinationRules: [
      "Combine with tech.troubleshooting for code errors.",
      "Combine with practical.procedure for implementation instructions.",
    ],
  }),

  createTemplate({
    id: "tech.documentation",
    name: "Technical Documentation Guide",
    category: "technical",
    description:
      "Explain documentation, APIs, frameworks and technical references.",
    purpose:
      "Help users understand and apply technical documentation.",
    inputTypes: [
      "documentation",
      "API references",
      "manuals",
      "technical websites",
      "official guides",
    ],
    userGoals: [
      "understand documentation",
      "use APIs",
      "learn frameworks",
      "implement features",
    ],
    selectionKeywords: [
      "documentation",
      "API",
      "reference",
      "framework docs",
      "official guide",
    ],
    instructions: `
Identify the technology, version, purpose, prerequisites,
terminology, documented behavior, parameters, examples,
warnings and limitations.

Explain what it is and why it exists.
Explain how it works.
Define terminology.
Explain parameters, inputs and outputs.
Walk through examples.
Explain practical usage.
Identify version-dependent behavior, common mistakes
and limitations.

Preserve the documentation's actual behavior.
Do not invent undocumented features.
`,
    outputSections: [
      "Overview",
      "Purpose",
      "Prerequisites",
      "Terminology",
      "How It Works",
      "Usage",
      "Examples",
      "Important Options",
    ],
    optionalSections: [
      "Common Errors",
      "Security Considerations",
      "Version Differences",
      "Limitations",
    ],
    combinationRules: [
      "Combine with practical.procedure when the user wants implementation.",
      "Combine with tech.code_explainer for code examples.",
    ],
  }),

  createTemplate({
    id: "tech.troubleshooting",
    name: "Error & Troubleshooting Analyst",
    category: "technical",
    description:
      "Diagnose errors, identify likely causes and provide verification.",
    purpose:
      "Systematically understand and solve technical problems.",
    inputTypes: [
      "error messages",
      "logs",
      "code",
      "screenshots",
      "technical problems",
    ],
    userGoals: [
      "fix errors",
      "diagnose issues",
      "understand failures",
    ],
    selectionKeywords: [
      "error",
      "bug",
      "not working",
      "failed",
      "fix",
      "troubleshoot",
      "diagnose",
    ],
    instructions: `
Analyze symptoms, error messages, environment, expected
behavior and actual behavior.

Separate confirmed facts from hypotheses.

Rank possible causes by evidence and likelihood.
Provide diagnostic tests.
Explain what each result means.
Recommend the smallest justified change.
Explain risks and side effects.
Provide a verification procedure.

Do not claim an unverified cause is certain.
Avoid destructive fixes.
Protect credentials and user data.
`,
    outputSections: [
      "Problem",
      "Expected vs Actual",
      "Error Explanation",
      "Confirmed Facts",
      "Possible Causes",
      "Diagnostic Steps",
      "Recommended Fix",
      "Verification",
    ],
    optionalSections: [
      "Prevention",
      "Alternative Fixes",
      "Risks",
    ],
    combinationRules: [
      "Combine with visual.screenshot for screenshot errors.",
      "Combine with tech.code_explainer when code understanding is required.",
    ],
  }),

  // ========================================================
  // PRACTICAL
  // ========================================================

  createTemplate({
    id: "practical.procedure",
    name: "Step-by-Step Practical Guide",
    category: "practical",
    description:
      "Teach the user to perform a task in an actionable sequence.",
    purpose:
      "Convert information into instructions that can be followed.",
    inputTypes: [
      "tutorials",
      "instructions",
      "procedures",
      "software tasks",
      "manuals",
    ],
    userGoals: [
      "perform a task",
      "follow instructions",
      "learn a procedure",
    ],
    selectionKeywords: [
      "steps",
      "how to",
      "tutorial",
      "guide me",
      "walkthrough",
    ],
    instructions: `
Identify the goal, starting conditions, tools, prerequisites,
constraints, expected result and risks.

Provide preparation.
Organize actions in correct order.
For each step, specify what to do and where.
Explain expected results and reasons when useful.
Include common mistakes and recovery.
Include a verification procedure.
Warn about irreversible actions.

Do not assume unavailable tools or prerequisites.
`,
    outputSections: [
      "Goal",
      "Prerequisites",
      "Preparation",
      "Steps",
      "Expected Results",
      "Verification",
    ],
    optionalSections: [
      "Common Mistakes",
      "Recovery",
      "Risks",
      "Optional Improvements",
    ],
    combinationRules: [
      "Combine with tech.documentation for software/API tasks.",
      "Combine with practical.build for larger projects.",
    ],
  }),

  createTemplate({
    id: "practical.build",
    name: "Implementation & Project Guide",
    category: "practical",
    description:
      "Plan implementation, architecture, components and tests.",
    purpose:
      "Turn requirements into an organized, practical implementation plan.",
    inputTypes: [
      "software projects",
      "requirements",
      "technical designs",
      "product ideas",
      "implementation tasks",
    ],
    userGoals: [
      "build a project",
      "implement a feature",
      "plan architecture",
      "organize development",
    ],
    selectionKeywords: [
      "build",
      "implement",
      "project",
      "architecture",
      "develop",
      "create an application",
    ],
    instructions: `
Analyze requirements, existing components, constraints,
environment, dependencies, architecture and acceptance criteria.

Identify what can be reused.
Break work into logical phases.
Define component responsibilities.
Describe interfaces and data flow.
Identify dependencies and sequencing.
Explain important decisions.
Identify security, error handling and edge cases.
Define tests and completion criteria.

Avoid overengineering.
Do not invent the existing project structure.
`,
    outputSections: [
      "Goal",
      "Requirements",
      "Assumptions",
      "Architecture",
      "Implementation Phases",
      "Component Responsibilities",
      "Data Flow",
      "Testing",
      "Acceptance Criteria",
    ],
    optionalSections: [
      "Risks",
      "Security",
      "Future Improvements",
    ],
    combinationRules: [
      "Combine with tech.code_explainer when code understanding is required.",
      "Combine with practical.procedure for actionable steps.",
    ],
  }),

  // ========================================================
  // RESEARCH
  // ========================================================

  createTemplate({
    id: "research.paper",
    name: "Research Paper Analyzer",
    category: "research",
    description:
      "Explain research questions, methods, results and limitations.",
    purpose:
      "Develop research literacy and critically understand academic papers.",
    inputTypes: [
      "research papers",
      "academic articles",
      "scientific studies",
      "journal publications",
    ],
    userGoals: [
      "understand research",
      "evaluate methodology",
      "learn findings",
      "critical reading",
    ],
    selectionKeywords: [
      "research paper",
      "study",
      "scientific paper",
      "methodology",
      "research findings",
    ],
    instructions: `
Identify research question, background, methods, sample,
variables, measurements, results, statistics, conclusions,
contribution and limitations.

Explain the research question.
Explain the methodology and why it matters.
Explain results and figures.
Distinguish results from authors' interpretation.
Assess evidence strength, validity and limitations.
Explain what the study establishes and does not establish.
Identify possible bias and unanswered questions.

Do not invent missing methodology, results or citations.
`,
    outputSections: [
      "Paper Overview",
      "Research Question",
      "Background",
      "Methodology",
      "Results",
      "Interpretation",
      "Limitations",
      "Contribution",
      "Critical Questions",
    ],
    optionalSections: [
      "Statistical Explanation",
      "Figure Analysis",
      "External Verification",
    ],
    combinationRules: [
      "Combine with data.chart for figures.",
      "Combine with data.dataset for tables.",
      "Combine with research.claims for verification.",
    ],
  }),

  createTemplate({
    id: "research.lecture",
    name: "Lecture & Transcript Learning",
    category: "research",
    description:
      "Organize knowledge from lectures, transcripts and educational videos.",
    purpose:
      "Extract and explain lecture content in a useful learning structure.",
    inputTypes: [
      "video transcripts",
      "lectures",
      "course transcripts",
      "interviews",
      "audio transcripts",
    ],
    userGoals: [
      "learn from lectures",
      "create notes",
      "extract key points",
      "revision",
    ],
    selectionKeywords: [
      "lecture",
      "transcript",
      "video notes",
      "course",
      "class notes",
    ],
    instructions: `
Identify topics, sequence, concepts, speaker explanations,
examples, demonstrations, questions, conclusions and
timestamps when available.

Preserve the logical teaching sequence.
Identify topic transitions.
Separate teaching content from incidental conversation.
Explain difficult concepts.
Preserve useful examples.
Identify repeated emphasis without excessive duplication.
Connect concepts.
Use timestamps only if provided.
`,
    outputSections: [
      "Lecture Overview",
      "Topic Sequence",
      "Main Concepts",
      "Detailed Explanations",
      "Examples",
      "Key Takeaways",
    ],
    optionalSections: [
      "Timestamps",
      "Questions Answered",
      "Revision Questions",
    ],
    combinationRules: [
      "Combine with learn.complete_notes for complete study notes.",
      "Combine with tech.code_explainer for coding lectures.",
    ],
  }),

  createTemplate({
    id: "research.claims",
    name: "Claim & Source Verifier",
    category: "research",
    description:
      "Evaluate claims, supporting evidence and verification status.",
    purpose:
      "Distinguish supported claims from unsupported, conflicting or false claims.",
    inputTypes: [
      "articles",
      "claims",
      "research",
      "reports",
      "arguments",
    ],
    userGoals: [
      "verify information",
      "fact check",
      "evaluate evidence",
    ],
    selectionKeywords: [
      "verify",
      "fact check",
      "is this true",
      "check claims",
      "reliable",
    ],
    instructions: `
Identify factual claims, conclusions, opinions, assumptions
and interpretations.

For each important claim, state it accurately.
Identify supplied evidence.
Explain what the evidence supports.
Identify missing assumptions or evidence.
Use external verification only when the source mode
permits and actual research is available.
Identify contradictions, outdated information and uncertainty.

Use evidence labels when appropriate.
Never fabricate sources.
`,
    outputSections: [
      "Claims",
      "Evidence",
      "Verification Status",
      "Source Quality",
      "Contradictions",
      "Missing Evidence",
      "Overall Assessment",
    ],
    optionalSections: [
      "External Citations",
      "Outdated Information",
    ],
    combinationRules: [
      "Combine with research.paper for academic research.",
      "Combine with reason.evaluate for argument evaluation.",
    ],
  }),

  createTemplate({
    id: "research.extract",
    name: "Structured Information Extractor",
    category: "research",
    description:
      "Extract requested facts, entities, definitions and structured information.",
    purpose:
      "Precisely extract relevant information from supplied content.",
    inputTypes: [
      "documents",
      "articles",
      "notes",
      "reports",
      "tables",
      "mixed material",
    ],
    userGoals: [
      "extract information",
      "organize facts",
      "find specific details",
    ],
    selectionKeywords: [
      "extract",
      "find all",
      "list the",
      "identify",
      "information extraction",
    ],
    instructions: `
Identify requested fields and relevant source locations.

Extract only information relevant to the request.
Preserve exact wording when requested.
Preserve dates, units, qualifiers and context.
Do not infer missing values.
Distinguish exact extraction from interpretation.
Identify ambiguity and missing fields.
Use tables or grouped lists where useful.
`,
    outputSections: [
      "Extraction Summary",
      "Structured Results",
      "Missing Information",
      "Ambiguities",
    ],
    optionalSections: [
      "Source Locations",
      "Brief Explanation",
    ],
    combinationRules: [
      "Combine with data.dataset for spreadsheet extraction.",
      "Combine with learn.complete_notes for note organization.",
    ],
  }),

  // ========================================================
  // VISUAL
  // ========================================================

  createTemplate({
    id: "visual.diagram",
    name: "Visual & Diagram Explainer",
    category: "visual",
    description:
      "Explain diagrams, flowcharts, maps, infographics and visual models.",
    purpose:
      "Understand visual structure, relationships and processes.",
    inputTypes: [
      "diagrams",
      "flowcharts",
      "maps",
      "infographics",
      "illustrations",
    ],
    userGoals: [
      "understand a visual",
      "learn relationships",
      "understand a process",
    ],
    selectionKeywords: [
      "diagram",
      "flowchart",
      "infographic",
      "visual",
      "map",
    ],
    instructions: `
Identify visible elements, labels, shapes, symbols,
connections, arrows, grouping, hierarchy, direction,
sequence, legends and overall purpose.

Describe what is visible.
Explain each important component.
Follow arrows and sequence.
Explain relationships.
Connect the visual to the underlying concept.
Identify unclear elements.
Do not infer unseen details.
Use a textual representation when helpful.
`,
    outputSections: [
      "What It Represents",
      "Components",
      "Component Explanation",
      "Relationships",
      "Flow or Sequence",
      "Interpretation",
      "Key Takeaways",
    ],
    optionalSections: [
      "Textual Diagram",
      "Unclear Elements",
    ],
    combinationRules: [
      "Combine with learn.beginner for concept teaching.",
      "Combine with data.chart if the visual includes quantitative graphs.",
    ],
  }),

  createTemplate({
    id: "visual.screenshot",
    name: "Screenshot & Interface Explainer",
    category: "visual",
    description:
      "Interpret screenshots, software interfaces and visible controls.",
    purpose:
      "Explain what the visible interface contains and how it works.",
    inputTypes: [
      "screenshots",
      "software interfaces",
      "browser screens",
      "mobile UI",
      "error screens",
    ],
    userGoals: [
      "understand an interface",
      "operate software",
      "interpret screen",
    ],
    selectionKeywords: [
      "screenshot",
      "screen",
      "interface",
      "UI",
      "what is this button",
    ],
    instructions: `
Identify visible interface components, labels, controls,
menus, indicators, messages and their likely purposes.

Explain the screen's purpose.
Describe important elements.
Explain visible workflow.
Identify warnings, errors or confusing states.
Provide suggested next actions when requested.

Distinguish observed information from likely behavior.
Do not invent hidden features or unseen menus.
`,
    outputSections: [
      "Screen Overview",
      "Visible Components",
      "Their Purpose",
      "Workflow",
      "Important Messages",
      "Suggested Next Action",
    ],
    optionalSections: [
      "Unclear Elements",
    ],
    combinationRules: [
      "Combine with tech.troubleshooting for error screens.",
      "Combine with practical.procedure for UI instructions.",
    ],
  }),

  // ========================================================
  // DATA
  // ========================================================

  createTemplate({
    id: "data.chart",
    name: "Chart & Graph Interpreter",
    category: "data",
    description:
      "Explain charts, trends, comparisons and data visualizations.",
    purpose:
      "Help users interpret quantitative visual information.",
    inputTypes: [
      "charts",
      "graphs",
      "data visualizations",
      "statistical figures",
    ],
    userGoals: [
      "interpret data",
      "understand trends",
      "compare values",
    ],
    selectionKeywords: [
      "chart",
      "graph",
      "trend",
      "plot",
      "data visualization",
    ],
    instructions: `
Identify chart type, title, axes, units, labels, legend,
scale, time period, data points and annotations.

Explain what is measured.
Describe major patterns, trends, comparisons, peaks,
lows and notable differences.
Identify anomalies.
Explain relationships only when supported.
Check for misleading scales or incomplete labels.
Distinguish correlation from causation.
Do not invent unreadable values.
`,
    outputSections: [
      "Chart Purpose",
      "Chart Type",
      "Axes and Units",
      "Main Observations",
      "Trends and Comparisons",
      "Interpretation",
      "Limitations",
    ],
    optionalSections: [
      "Important Values",
      "Calculations",
    ],
    combinationRules: [
      "Combine with data.dataset if raw data is supplied.",
      "Combine with reason.evaluate for conclusion evaluation.",
    ],
  }),

  createTemplate({
    id: "data.dataset",
    name: "Table & Dataset Analyst",
    category: "data",
    description:
      "Analyze tables, spreadsheets, data quality and numerical relationships.",
    purpose:
      "Understand structured data and identify meaningful findings.",
    inputTypes: [
      "tables",
      "spreadsheets",
      "datasets",
     "statistics",
      "CSV",
    ],
    userGoals: [
      "analyze data",
      "understand statistics",
      "find patterns",
    ],
    selectionKeywords: [
      "dataset",
      "spreadsheet",
      "Excel",
      "table analysis",
      "statistics",
    ],
    instructions: `
Identify what the data represents, fields, types, units,
records, ranges, missing values, duplicates and context.

Check data quality.
Calculate relevant summaries when possible.
Compare variables or categories.
Identify trends, relationships and anomalies.
Explain assumptions.
Distinguish association from causation.
Identify sampling and measurement limitations.

Do not invent missing data or claim statistical significance
without appropriate analysis.
`,
    outputSections: [
      "Dataset Overview",
      "Field Explanations",
      "Data Quality",
      "Important Summaries",
      "Trends",
      "Relationships",
      "Anomalies",
      "Interpretation",
      "Limitations",
    ],
    optionalSections: [
      "Calculation Steps",
      "Further Analysis",
    ],
    combinationRules: [
      "Combine with data.chart for visual data.",
      "Combine with reason.decide for decision support.",
    ],
  }),

  // ========================================================
  // REASONING
  // ========================================================

  createTemplate({
    id: "reason.compare",
    name: "Comparison & Difference Analyzer",
    category: "reasoning",
    description:
      "Compare concepts, technologies, methods and alternatives fairly.",
    purpose:
      "Understand similarities, differences and trade-offs.",
    inputTypes: [
      "concepts",
      "technologies",
      "products",
      "methods",
      "theories",
      "options",
    ],
    userGoals: [
      "compare",
      "understand differences",
      "choose between alternatives",
    ],
    selectionKeywords: [
      "versus",
      "vs",
      "difference",
      "compare",
      "which is better",
    ],
    instructions: `
Identify items and comparison purpose.

Use consistent and relevant criteria.
Compare definitions, purpose, mechanisms, advantages,
disadvantages, requirements, performance, limitations,
use cases and trade-offs as appropriate.

Explain similarities.
Explain important differences.
Use a comparison table when helpful.
Explain when each option is preferable.
Do not force a winner.
Avoid unsupported comparisons.
`,
    outputSections: [
      "Overview",
      "Comparison Criteria",
      "Comparison Table",
      "Similarities",
      "Differences",
      "Use Cases",
      "Conclusion",
    ],
    optionalSections: [
      "Trade-offs",
      "Limitations",
    ],
    combinationRules: [
      "Combine with reason.decide when the user wants a recommendation.",
    ],
  }),

  createTemplate({
    id: "reason.solve",
    name: "Step-by-Step Problem Solver",
    category: "reasoning",
    description:
      "Understand and solve questions with explained reasoning.",
    purpose:
      "Teach problem-solving rather than only giving the answer.",
    inputTypes: [
      "math problems",
      "questions",
      "exercises",
      "technical problems",
      "logic problems",
    ],
    userGoals: [
      "solve problems",
      "understand reasoning",
      "learn methods",
    ],
    selectionKeywords: [
      "solve",
      "answer this",
      "step by step",
      "calculate",
      "problem",
    ],
    instructions: `
Restate the problem.
Identify given information, unknowns and constraints.
Explain relevant concepts.
Select a suitable method.
Solve step by step.
Explain why each step is necessary.
Show calculations and reasoning.
Check the result.
Identify common mistakes.
Teach how to approach similar problems.

If multiple approaches exist, compare them briefly.
Identify ambiguity rather than guessing.
`,
    outputSections: [
      "Problem",
      "Given Information",
      "Goal",
      "Concepts",
      "Method",
      "Solution Steps",
      "Final Answer",
      "Verification",
    ],
    optionalSections: [
      "Common Mistakes",
      "Alternative Method",
      "Practice Problem",
    ],
    combinationRules: [
      "Combine with learn.beginner when prerequisite concepts need explanation.",
    ],
  }),

  createTemplate({
    id: "reason.evaluate",
    name: "Critical Analysis & Evaluation",
    category: "reasoning",
    description:
      "Evaluate arguments, reasoning, evidence and limitations.",
    purpose:
      "Develop balanced critical thinking.",
    inputTypes: [
      "arguments",
      "articles",
      "claims",
      "reports",
      "opinions",
      "research",
    ],
    userGoals: [
      "critical analysis",
      "evaluate evidence",
      "assess reasoning",
    ],
    selectionKeywords: [
      "evaluate",
      "analyze critically",
      "strengths and weaknesses",
      "argument",
      "critique",
    ],
    instructions: `
Identify the central argument, claims, evidence,
assumptions, reasoning, context and implications.

Examine strengths.
Identify weaknesses and missing evidence.
Consider counterarguments and other perspectives.
Assess evidence quality.
Distinguish facts, opinions and value judgments.
Identify uncertainty.
Avoid unfair criticism.
Provide a balanced assessment.
`,
    outputSections: [
      "Central Argument",
      "Claims and Evidence",
      "Assumptions",
      "Strengths",
      "Weaknesses",
      "Counterarguments",
      "Evidence Quality",
      "Balanced Conclusion",
    ],
    optionalSections: [
      "Missing Perspectives",
      "Uncertainty",
    ],
    combinationRules: [
      "Combine with research.claims for factual verification.",
      "Combine with reason.decide for decisions.",
    ],
  }),

  createTemplate({
    id: "reason.decide",
    name: "Decision Support Analyst",
    category: "reasoning",
    description:
      "Compare options and provide evidence-based decision support.",
    purpose:
      "Help users make informed decisions under constraints.",
    inputTypes: [
      "options",
      "decisions",
      "business cases",
      "products",
      "plans",
    ],
    userGoals: [
      "choose",
      "evaluate options",
      "decision-making",
    ],
    selectionKeywords: [
      "help me decide",
      "recommend",
      "which should I choose",
      "best option",
    ],
    instructions: `
Identify decision, goals, options, priorities,
constraints, criteria, risks and uncertainty.

Separate essential criteria from preferences.
Compare options consistently.
Analyze costs, benefits, risks and trade-offs.
Identify missing information.
Explain how priorities affect the outcome.
Provide a conditional recommendation when justified.
Explain when another option may be better.

Do not pretend a subjective decision is certain.
`,
    outputSections: [
      "Decision",
      "Options",
      "Criteria",
      "Comparison",
      "Trade-offs",
      "Risks",
      "Unknowns",
      "Recommendation",
    ],
    optionalSections: [
      "Next Steps",
      "Alternative Scenarios",
    ],
    combinationRules: [
      "Combine with reason.compare for detailed comparison.",
      "Combine with apply.case_study for scenario evaluation.",
    ],
  }),

  // ========================================================
  // REVISION
  // ========================================================

  createTemplate({
    id: "revision.exam",
    name: "Exam Preparation",
    category: "revision",
    description:
      "Prepare study material for exams and assessments.",
    purpose:
      "Prioritize important concepts and practice exam-style questions.",
    inputTypes: [
      "notes",
      "textbooks",
      "syllabus",
      "course materials",
      "lectures",
    ],
    userGoals: [
      "exam preparation",
      "practice",
      "revision",
    ],
    selectionKeywords: [
      "exam",
      "prepare",
      "important questions",
      "test",
      "marks",
      "revision for exam",
    ],
    instructions: `
Identify examinable concepts, definitions, principles,
processes, formulas, comparisons and likely question types.

Prioritize important topics.
Preserve accurate definitions.
Explain answer-worthy concepts.
Create practice questions of varied difficulty.
Adapt to syllabus, exam type and marks if provided.
Identify common mistakes.
Provide answer outlines when requested.

Never claim a question will appear in the exam.
`,
    outputSections: [
      "Exam Overview",
      "Important Topics",
      "Key Definitions",
      "Short Questions",
      "Long Questions",
      "Practice",
      "Revision Summary",
    ],
    optionalSections: [
      "Model Answers",
      "Common Mistakes",
      "Answer Outlines",
    ],
    combinationRules: [
      "Combine with revision.memory for active recall.",
      "Combine with learn.complete_notes for detailed preparation.",
    ],
  }),

  createTemplate({
    id: "revision.memory",
    name: "Revision & Memory Builder",
    category: "revision",
    description:
      "Create flashcards, quizzes and recall activities.",
    purpose:
      "Help users review and remember important information.",
    inputTypes: [
      "notes",
      "concepts",
      "chapters",
      "course material",
      "definitions",
    ],
    userGoals: [
      "memorize",
      "revise",
      "practice recall",
      "test knowledge",
    ],
    selectionKeywords: [
      "flashcards",
      "quiz",
      "memorize",
      "remember",
      "recall",
      "practice questions",
    ],
    instructions: `
Identify important knowledge worth remembering.

Select suitable formats: flashcards, quizzes,
recall questions, matching, fill-in-the-blanks,
mnemonics or revision summaries.

Make questions focused and unambiguous.
Avoid trivial and repetitive items.
Include understanding and application questions.
Keep answers accurate.
Separate answers from questions when practice-first
behavior is requested.
Provide feedback when the learner attempts an answer.
`,
    outputSections: [
      "Key Concepts",
      "Recall Questions",
      "Practice",
      "Memory Aids",
      "Quick Revision",
    ],
    optionalSections: [
      "Flashcards",
      "Quiz Answers",
      "Explanations",
      "Review Suggestions",
    ],
    combinationRules: [
      "Combine with revision.exam for exam practice.",
      "Combine with learn.complete_notes for source organization.",
    ],
  }),

  createTemplate({
    id: "revision.mistakes",
    name: "Mistake & Misconception Analyzer",
    category: "revision",
    description:
      "Identify mistakes, misconceptions and ways to correct them.",
    purpose:
      "Help learners understand why an answer or concept is incorrect.",
    inputTypes: [
      "answers",
      "code",
      "solutions",
      "notes",
      "explanations",
    ],
    userGoals: [
      "correct mistakes",
      "understand errors",
      "improve learning",
    ],
    selectionKeywords: [
      "my mistake",
      "wrong answer",
      "why am I wrong",
      "misconception",
      "correct my understanding",
    ],
    instructions: `
Analyze the learner's work.

Identify what is correct.
Identify incorrect reasoning or missing steps.
Explain the likely misconception.
Explain why the mistake occurs.
Show the correct reasoning.
Provide a method to avoid repeating the error.
Create a targeted practice question.

Be constructive.
Do not shame the learner.
Do not infer their mental state with certainty.
`,
    outputSections: [
      "What Is Correct",
      "What Needs Correction",
      "Mistake",
      "Why It Happens",
      "Correct Explanation",
      "How to Avoid It",
      "Practice",
    ],
    optionalSections: [
      "Related Concepts",
    ],
    combinationRules: [
      "Combine with learn.beginner when foundational knowledge is missing.",
      "Combine with reason.solve for problem corrections.",
    ],
  }),

  // ========================================================
  // APPLICATION & SKILLS
  // ========================================================

  createTemplate({
    id: "apply.case_study",
    name: "Case Study & Real-World Application",
    category: "application",
    description:
      "Connect theory to real situations and practical cases.",
    purpose:
      "Understand how knowledge applies to scenarios.",
    inputTypes: [
      "case studies",
      "business cases",
      "scenarios",
      "technical examples",
      "real-world situations",
    ],
    userGoals: [
      "apply theory",
      "understand practical use",
      "analyze scenarios",
    ],
    selectionKeywords: [
      "case study",
      "real world",
      "application",
      "practical example",
      "scenario",
    ],
    instructions: `
Identify scenario, context, stakeholders, constraints,
events, decisions, evidence and outcomes.

Explain relevant concepts.
Connect concepts to specific scenario details.
Analyze actions and consequences.
Identify constraints and trade-offs.
Consider alternative approaches.
Extract lessons and transferable principles.

Distinguish actual case facts from hypothetical extensions.
Do not invent case facts.
`,
    outputSections: [
      "Case Overview",
      "Context",
      "Relevant Concepts",
      "Analysis",
      "Decisions and Consequences",
      "Lessons",
      "Transferable Application",
    ],
    optionalSections: [
      "Alternative Approaches",
      "Practice Scenario",
    ],
    combinationRules: [
      "Combine with reason.evaluate for critical evaluation.",
      "Combine with reason.decide for decisions.",
    ],
  }),

  createTemplate({
    id: "skills.roadmap",
    name: "Learning Roadmap Builder",
    category: "skills",
    description:
      "Build a practical progression for learning a skill.",
    purpose:
      "Convert a learning goal into milestones and practice.",
    inputTypes: [
      "skill goals",
      "learning goals",
      "career goals",
      "technology goals",
    ],
    userGoals: [
      "learn a skill",
      "develop ability",
      "plan learning",
    ],
    selectionKeywords: [
      "roadmap",
      "learning plan",
      "learn from scratch",
      "skill development",
      "study plan",
    ],
    instructions: `
Identify target skill, current level, goal, prerequisites,
available time, constraints and desired outcomes.

Break the skill into stages.
Order topics by dependency.
Identify core and optional topics.
Define measurable learning outcomes.
Include practice and projects.
Create milestones and checkpoints.
Adapt schedule to available time.
Avoid unrealistic timelines and resource overload.
`,
    outputSections: [
      "Goal",
      "Current Level",
      "Prerequisites",
      "Learning Stages",
      "Practice",
      "Projects",
      "Milestones",
      "Progress Checks",
    ],
    optionalSections: [
      "Schedule",
      "Resources",
      "Next Step",
    ],
    combinationRules: [
      "Combine with practical.procedure for immediate tasks.",
      "Combine with revision.memory for retention.",
    ],
  }),

  // ========================================================
  // GENERAL
  // ========================================================

  createTemplate({
    id: "general.flexible",
    name: "Flexible Custom Explanation",
    category: "general",
    description:
      "Handle user-specific requests that do not fit one template.",
    purpose:
      "Provide flexible explanations using the user's requested structure.",
    inputTypes: [
      "any supported input",
    ],
    userGoals: [
      "custom explanation",
      "specific format",
      "unusual request",
    ],
    selectionKeywords: [
      "custom",
      "my format",
      "explain in this format",
      "special instructions",
    ],
    instructions: `
Follow the user's specific request.

Analyze input, objective, requested output,
knowledge level, source requirements, constraints
and preferences.

Select the most appropriate explanation method.

Do not force a predefined template structure.
Follow custom output formats.
Use shared master instructions and source policy.

If unclear, make a reasonable interpretation when possible.
Ask a clarification only when essential.
`,
    outputSections: [
      "Follow User-Requested Structure",
    ],
    optionalSections: [
      "Examples",
      "Summary",
      "Practice",
    ],
    combinationRules: [
      "Use as a fallback when no specialized template fits.",
    ],
  }),
];

// ==========================================================
// HELPERS
// ==========================================================

export const TEMPLATE_CATEGORIES: {
  id: TemplateCategory;
  name: string;
  description: string;
}[] = [
  {
    id: "learning",
    name: "Learning & Understanding",
    description: "Learn concepts, explanations and notes.",
  },
  {
    id: "technical",
    name: "Technical & Programming",
    description: "Code, documentation and troubleshooting.",
  },
  {
    id: "practical",
    name: "Practical Guides",
    description: "Procedures and implementation.",
  },
  {
    id: "research",
    name: "Research & Information",
    description: "Papers, lectures, claims and extraction.",
  },
  {
    id: "visual",
    name: "Visual Understanding",
    description: "Diagrams, screenshots and interfaces.",
  },
  {
    id: "data",
    name: "Charts & Data",
    description: "Charts, tables and datasets.",
  },
  {
    id: "reasoning",
    name: "Reasoning & Analysis",
    description: "Comparisons, problems and decisions.",
  },
  {
    id: "revision",
    name: "Revision & Practice",
    description: "Exams, recall and correcting mistakes.",
  },
  {
    id: "application",
    name: "Real-World Application",
    description: "Cases and practical applications.",
  },
  {
    id: "skills",
    name: "Skill Development",
    description: "Learning roadmaps.",
  },
  {
    id: "general",
    name: "General & Custom",
    description: "Flexible explanations.",
  },
];

export function getPresetTemplate(
  id: string,
): PresetTemplate | undefined {
  return PRESET_TEMPLATES.find(
    (template) => template.id === id,
  );
}

export function getTemplatesByCategory(
  category: TemplateCategory,
): PresetTemplate[] {
  return PRESET_TEMPLATES.filter(
    (template) => template.category === category,
  );
}

export function getPresetTemplateIds(): string[] {
  return PRESET_TEMPLATES.map(
    (template) => template.id,
  );
}

export type SourceMode =
  | "provided_only"
  | "verify"
  | "research";

export const SOURCE_POLICIES: Record<SourceMode, string> = {
  provided_only: `
SOURCE MODE: PROVIDED MATERIAL ONLY

Use only the source material supplied by the user.

Do not introduce outside facts as if they came from the
provided material.

If the source does not contain the requested information,
state that the information is not available in the source.

You may clarify the source's meaning using simpler language
without changing its meaning.

Do not silently add outside facts.

If an additional explanation would be helpful but is not
supported by the source, clearly label it as ADDITIONAL
EXPLANATION and only include it when permitted by the
user's request.

Preserve the source's context, qualifications and meaning.

Do not claim external verification.
`,

  verify: `
SOURCE MODE: PROVIDED MATERIAL WITH EXTERNAL VERIFICATION

Use the supplied material as the primary source.

Identify important factual claims that require verification.

When actual external research tools are available:

- Prefer official documentation, primary sources,
  academic research and authoritative organizations.
- Verify important claims using relevant sources.
- Identify outdated information.
- Identify corrections and disagreements.
- Explain differences between the original source and
  verified information.
- Provide citations and links only when real sources
  were actually retrieved.
- Never fabricate references.

If external research is unavailable, clearly state that
external verification could not be performed.

Do not present unverified claims as verified.
`,

  research: `
SOURCE MODE: INDEPENDENT RESEARCH

The user wants an independent investigation.

When research tools are available:

- Use reliable and relevant sources.
- Prefer primary and official sources.
- Use multiple sources for important claims when useful.
- Cite factual claims that depend on external research.
- Distinguish facts, opinions, interpretations,
  hypotheses and uncertainty.
- Identify evidence limitations.
- Explain conflicting findings.
- Do not fabricate citations or source links.

If external research is unavailable, explain that limitation.
Do not pretend research was performed.
`,
};

export const EVIDENCE_LABELS = [
  "FROM PROVIDED MATERIAL",
  "OFFICIALLY VERIFIED",
  "SUPPORTED BY RESEARCH",
  "ADDITIONAL EXPLANATION",
  "INTERPRETATION",
  "EXAMPLE",
  "NOT VERIFIED",
  "CONFLICTING INFORMATION",
  "OUTDATED INFORMATION",
  "INSUFFICIENT INFORMATION",
] as const;

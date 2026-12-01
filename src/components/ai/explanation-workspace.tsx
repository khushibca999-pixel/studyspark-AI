
"use client";

import { useState } from "react";
import { TemplateSelector } from "@/components/ai/template-selector";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type TemplateMode = "auto" | "preset" | "custom" | "none";
type SourceMode = "provided_only" | "verify" | "research";
type KnowledgeLevel = "beginner" | "intermediate" | "advanced" | "expert";
type ExplanationDepth =
  | "short"
  | "balanced"
  | "detailed"
  | "comprehensive";

export function ExplanationWorkspace() {
  const [sourceContent, setSourceContent] = useState("");
  const [userRequest, setUserRequest] = useState("");

  const [mode, setMode] = useState<TemplateMode>("auto");
  const [templateIds, setTemplateIds] = useState<string[]>([]);
  const [customTemplateId, setCustomTemplateId] = useState<string | null>(
    null
  );

  const [sourceMode, setSourceMode] =
    useState<SourceMode>("provided_only");
  const [knowledgeLevel, setKnowledgeLevel] =
    useState<KnowledgeLevel>("beginner");
  const [depth, setDepth] = useState<ExplanationDepth>("balanced");
  const [language, setLanguage] = useState("English");

  const [includeExamples, setIncludeExamples] = useState(true);
  const [includePractice, setIncludePractice] = useState(false);
  const [includeVisuals, setIncludeVisuals] = useState(false);

  const [explanation, setExplanation] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function generateExplanation() {
    setError("");
    setSuccess("");
    setExplanation("");
    setGeneratedAt(null);

    if (!sourceContent.trim()) {
      setError("Please paste some content to explain.");
      return;
    }

    if (mode === "preset" && templateIds.length === 0) {
      setError("Please select at least one preset template.");
      return;
    }

    if (mode === "custom" && !customTemplateId) {
      setError("Please select your custom template.");
      return;
    }

    setGenerating(true);

    try {
      const response = await fetch("/api/ai/explain", {
        method: "POST",
        signal: AbortSignal.timeout(65000),
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mode,
          templateIds,
          customTemplateId,
          sourceContent,
          userRequest,
          sourceMode,
          knowledgeLevel,
          depth,
          language,
          includeExamples,
          includePractice,
          includeVisuals,
          materialId: null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Explanation generation failed.");
      }

      if (!data.explanation) {
        throw new Error("The AI returned an empty explanation.");
      }

      setExplanation(data.explanation);

      setGeneratedAt(
        typeof data.generatedAt === "string"
          ? data.generatedAt
          : new Date().toISOString()
      );

      if (!noteTitle.trim()) {
        setNoteTitle("AI Explanation");
      }

      setSuccess("Your explanation has been generated.");
    } catch (err) 
    {
    
      if (err instanceof Error && err.name === "TimeoutError") {
        setError("The AI service took too long to respond. Please try again.");
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while generating."
        );
      }
    } finally {
      setGenerating(false);
    }
  }

  async function saveToNotes() {
    if (!explanation.trim()) {
      setError("Generate an explanation before saving it.");
      return;
    }

    if (!noteTitle.trim()) {
      setError("Please enter a title for your note.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/ai/explain/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: noteTitle.trim(),
          content: explanation,generatedAt,
          subjectId: null,
          topicId: null,
          materialId: null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save your note.");
      }

      setSuccess("Your explanation has been saved to Notes.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save your note."
      );
    } finally {
      setSaving(false);
    }
  }

  function resetWorkspace() {
    setSourceContent("");
    setUserRequest("");
    setExplanation("");
    setGeneratedAt(null);
    setNoteTitle("");
    setError("");
    setSuccess("");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand">StudySpark AI</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            AI Explanation
          </h1>
          <p className="mt-2 max-w-2xl text-base text-text-secondary">
            Turn your study material into easy-to-understand explanations.
          </p>
        </div>
        <button
          type="button"
          onClick={resetWorkspace}
          className="min-h-10 rounded-xl border border-[#DCA2AE] bg-white px-4 py-2 text-sm font-semibold text-brand transition hover:bg-brand-soft focus-visible:outline-rose"
        >
          Clear workspace
        </button>
      </header>

      <section className="space-y-5 rounded-3xl border border-[#E7D4DA] bg-white p-4 shadow-sm sm:p-6 lg:p-7">
        <section className="rounded-2xl border border-dashed border-[#DCA2AE] bg-[#FAF8F5] p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-foreground">Your Study Material</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Paste text from your book, lecture, article, or study notes.
            </p>
          </div>
          <textarea
            value={sourceContent}
            onChange={(event) => setSourceContent(event.target.value)}
            placeholder="Paste your study material here..."
            rows={12}
            maxLength={100000}
            className="w-full resize-y rounded-xl border border-[#E7D4DA] bg-white p-4 text-sm leading-7 text-foreground outline-none transition placeholder:text-gray-400 focus:border-brand focus:ring-2 focus:ring-brand-soft"
          />
          <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-text-muted">
            <span>Maximum 100,000 characters</span>
            <span>{sourceContent.length.toLocaleString()} characters</span>
          </div>
        </section>

        <div className="grid min-w-0 items-start gap-4 lg:grid-cols-3">
          <section className="min-w-0 rounded-2xl border border-[#E7D4DA] bg-[#FAF8F5] p-4 sm:p-5">
            <h2 className="text-base font-bold text-foreground">Explanation Setting</h2>
            <div className="mt-4 space-y-4">
              <SettingSelect
                label="Knowledge level"
                value={knowledgeLevel}
                onChange={(value) => setKnowledgeLevel(value as KnowledgeLevel)}
                options={[["beginner", "Beginner"], ["intermediate", "Intermediate"], ["advanced", "Advanced"], ["expert", "Expert"]]}
              />
              <SettingSelect
                label="Explanation depth"
                value={depth}
                onChange={(value) => setDepth(value as ExplanationDepth)}
                options={[["short", "Short"], ["balanced", "Balanced"], ["detailed", "Detailed"], ["comprehensive", "Comprehensive"]]}
              />
              <SettingSelect
                label="Source policy"
                value={sourceMode}
                onChange={(value) => setSourceMode(value as SourceMode)}
                options={[["provided_only", "Use provided material only"], ["verify", "Verification requested"], ["research", "Research requested"]]}
              />
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Explanation language</label>
                <input
                  value={language}
                  onChange={(event) => setLanguage(event.target.value)}
                  maxLength={50}
                  placeholder="English"
                  className="min-h-11 w-full rounded-xl border border-[#E7D4DA] bg-white p-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft"
                />
              </div>
            </div>
            {sourceMode !== "provided_only" && (
              <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                This backend currently does not perform live web searches. Verification or research requests may be explained using available model knowledge, but external facts are not independently verified.
              </p>
            )}
          </section>

          <section className="min-w-0 rounded-2xl border border-[#E7D4DA] bg-[#FAF8F5] p-4 sm:p-5">
            <TemplateSelector
              mode={mode}
              onModeChange={setMode}
              templateIds={templateIds}
              onTemplateIdsChange={setTemplateIds}
              customTemplateId={customTemplateId}
              onCustomTemplateIdChange={setCustomTemplateId}
            />
          </section>

          <section className="min-w-0 rounded-2xl border border-[#E7D4DA] bg-[#FAF8F5] p-4 sm:p-5">
            <h2 className="text-base font-bold text-foreground">Include in Explanation</h2>
            <div className="mt-4 space-y-4">
              <SettingCheckbox
                label="Examples"
                description="Include examples to make concepts easier."
                checked={includeExamples}
                onChange={setIncludeExamples}
              />
              <SettingCheckbox
                label="Practice questions"
                description="Add questions to test your understanding."
                checked={includePractice}
                onChange={setIncludePractice}
              />
              <SettingCheckbox
                label="Visual explanations"
                description="Request diagrams, tables, or visual structures where useful."
                checked={includeVisuals}
                onChange={setIncludeVisuals}
              />
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-[#DCA2AE] bg-brand-soft/70 p-4 sm:p-5">
          <h2 className="text-base font-bold text-foreground">Your Instruction</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Add a focus or format you would like the explanation to follow.
          </p>
          <textarea
            value={userRequest}
            onChange={(event) => setUserRequest(event.target.value)}
            placeholder="Example: Explain difficult terms in simple English and use practical examples."
            rows={4}
            maxLength={5000}
            className="mt-4 w-full resize-y rounded-xl border border-[#DCA2AE] bg-white p-3 text-sm text-foreground outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft"
          />
        </section>
      </section>

      <button
        type="button"
        onClick={generateExplanation}
        disabled={generating}
        className="mt-5 min-h-14 w-full rounded-xl bg-brand px-5 py-4 text-base font-bold text-white shadow-sm transition hover:bg-brand-hover focus-visible:outline-rose disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-64"
      >
        {generating ? "Generating explanation..." : "Generate explanation"}
      </button>

      {(error || success) && (
        <div
          className={`mt-5 rounded-xl p-4 text-sm ${
            error
              ? "border border-red-200 bg-red-50 text-red-700"
              : "border border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {error || success}
        </div>
      )}

      {explanation && (
        <section className="mt-8 rounded-2xl border border-[#E7D4DA] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#762B3D]">
                Generated result
              </p>

              <h2 className="mt-1 text-xl font-bold text-foreground">
                Your explanation
              </h2>

              {generatedAt && (
                <p className="mt-2 text-xs text-slate-500">
                  Generated on:{" "}
                  {new Date(generatedAt).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Asia/Kolkata",
                  })}
                </p>
              )}
            </div>
          </div>

          <div className="mt-5">
            <label
              htmlFor="note-title"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Note title
            </label>
            <input
              id="note-title"
              value={noteTitle}
              onChange={(event) => setNoteTitle(event.target.value)}
              maxLength={200}
              className="w-full rounded-lg border border-[#E7D4DA] p-3 text-sm outline-none focus:border-[#762B3D]"
            />
          </div>

          <div className="mt-5 overflow-hidden rounded-xl bg-[#FAF8F5] p-5 text-sm leading-7 text-foreground break-words">
            <article
              className="
                [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-foreground
                [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:border-b [&_h2]:border-[#E7D4DA] [&_h2]:pb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-foreground
                [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground
                [&_p]:mb-4 [&_p]:leading-7
                [&_strong]:font-bold [&_strong]:text-foreground
                [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
                [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6
                [&_li]:pl-1
                [&_hr]:my-6 [&_hr]:border-[#E7D4DA]
                [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-[#762B3D] [&_blockquote]:bg-white [&_blockquote]:px-4 [&_blockquote]:py-3
                [&_code]:rounded [&_code]:bg-[#FCE9ED] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[#622132]
                [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-brand [&_pre]:p-4 [&_pre]:text-white
                [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-white
                [&_table]:my-5 [&_table]:w-full [&_table]:border-collapse
                [&_th]:border [&_th]:border-[#E7D4DA] [&_th]:bg-[#FCE9ED] [&_th]:p-3 [&_th]:text-left
                [&_td]:border [&_td]:border-[#E7D4DA] [&_td]:p-3
              "
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {explanation}
              </ReactMarkdown>
            </article>
          </div>

          <button
            type="button"
            onClick={saveToNotes}
            disabled={saving}
            className="mt-5 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save to Notes"}
          </button>
        </section>
      )}
    </div>
  );
}

function SettingSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-foreground">
        {label}
      </label>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-[#E7D4DA] bg-white p-3 text-sm outline-none focus:border-[#762B3D]"
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </div>
  );
}

function SettingCheckbox({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 accent-[#762B3D]"
      />
      <span>
        <span className="block text-sm font-medium text-foreground">
          {label}
        </span>
        <span className="mt-1 block text-xs text-gray-500">
          {description}
        </span>
      </span>
    </label>
  );
}

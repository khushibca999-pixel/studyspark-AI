
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Save, X } from "lucide-react";

type Option = {
  id: string;
  name: string;
};

type MaterialOption = {
  id: string;
  title: string;
};

type Note = {
  id: string;
  title: string;
  content: string;
  subject_id: string | null;
  topic_id: string | null;
  material_id: string | null;
};

type Props = {
  subjects: Option[];
  topics: (Option & { subject_id: string })[];
  materials: MaterialOption[];
  note?: Note;
};

export default function NoteForm({
  subjects,
  topics,
  materials,
  note,
}: Props) {
  const router = useRouter();
  const isEditing = Boolean(note);

  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [subjectId, setSubjectId] = useState(note?.subject_id ?? "");
  const [topicId, setTopicId] = useState(note?.topic_id ?? "");
  const [materialId, setMaterialId] = useState(note?.material_id ?? "");
  const [saving, setSaving] = useState(false);

  const filteredTopics = topics.filter(
    (topic) => topic.subject_id === subjectId
  );

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving) return;

    setSaving(true);

    try {
      const payload = {
        title,
        content,
        subjectId,
        topicId,
        materialId,
      };

      const response = await fetch(
        isEditing ? `/api/notes/${note!.id}` : "/api/notes",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save note.");
      }

      toast.success(result.message || "Note saved successfully.");

      router.push(
        isEditing ? `/notes/${note!.id}` : "/notes"
      );

      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
    >
      <div>
        <label
          htmlFor="note-title"
          className="mb-2 block text-sm font-semibold text-foreground"
        >
          Note title
        </label>

        <input
          id="note-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          minLength={2}
          maxLength={120}
          required
          placeholder="Example: Python Functions"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="note-subject"
            className="mb-2 block text-sm font-semibold text-foreground"
          >
            Subject (optional)
          </label>

          <select
            id="note-subject"
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setTopicId("");
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            <option value="">No subject</option>

            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="note-topic"
            className="mb-2 block text-sm font-semibold text-foreground"
          >
            Topic (optional)
          </label>

          <select
            id="note-topic"
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            disabled={!subjectId}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm disabled:bg-slate-50"
          >
            <option value="">No topic</option>

            {filteredTopics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="note-material"
          className="mb-2 block text-sm font-semibold text-foreground"
        >
          Link study material (optional)
        </label>

        <select
          id="note-material"
          value={materialId}
          onChange={(e) => setMaterialId(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
        >
          <option value="">No linked material</option>

          {materials.map((material) => (
            <option key={material.id} value={material.id}>
              {material.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="note-content"
            className="text-sm font-semibold text-foreground"
          >
            Note content
          </label>

          <span className="text-xs text-slate-400">
            {content.length}/50,000
          </span>
        </div>

        <textarea
          id="note-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={50000}
          required
          rows={16}
          placeholder="Start writing your study notes..."
          className="w-full resize-y rounded-xl border border-slate-200 px-4 py-4 text-sm leading-7 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
        />
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.back()}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          <X size={17} />
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#762B3D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#622132] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={17} />
          {saving
            ? "Saving..."
            : isEditing
              ? "Update note"
              : "Save note"}
        </button>
      </div>
    </form>
  );
}

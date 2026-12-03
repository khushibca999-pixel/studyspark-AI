
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Search,
  FileText,
  Trash2,
  Pencil,
  Eye,
} from "lucide-react";

type Note = {
  id: string;
  title: string;
  content: string;
  subject_id: string | null;
  topic_id: string | null;
  created_at: string;
  updated_at: string;
};

type Props = {
  notes: Note[];
  subjects: { id: string; name: string }[];
  topics: {
    id: string;
    name: string;
    subject_id: string;
  }[];
};

export default function NotesLibrary({
  notes,
  subjects,
  topics,
}: Props) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [topicFilter, setTopicFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const subjectNames = useMemo(
    () => new Map(subjects.map((s) => [s.id, s.name])),
    [subjects]
  );

  const topicNames = useMemo(
    () => new Map(topics.map((t) => [t.id, t.name])),
    [topics]
  );

  const filteredTopics = topics.filter(
    (topic) => !subjectFilter || topic.subject_id === subjectFilter
  );

  const filteredNotes = useMemo(() => {
    const term = search.trim().toLowerCase();

    return notes
      .filter((note) => {
        const matchesSearch =
          !term ||
          note.title.toLowerCase().includes(term) ||
          note.content.toLowerCase().includes(term);

        const matchesSubject =
          !subjectFilter || note.subject_id === subjectFilter;

        const matchesTopic =
          !topicFilter || note.topic_id === topicFilter;

        return matchesSearch && matchesSubject && matchesTopic;
      })
      .sort((a, b) => {
        const difference =
          new Date(a.updated_at).getTime() -
          new Date(b.updated_at).getTime();

        return sort === "oldest" ? difference : -difference;
      });
  }, [notes, search, subjectFilter, topicFilter, sort]);

  async function deleteNote(noteId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this note?"
    );

    if (!confirmed) return;

    setDeletingId(noteId);

    try {
      const response = await fetch(`/api/notes/${noteId}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete note.");
      }

      toast.success("Note deleted successfully.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Delete failed."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        {/*
        <Link
          href="/notes/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#762B3D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#622132]"
        >
          <Plus size={18} />
          Create note
        </Link>
        */}
      </div>

      {/* Search and filters */}
      <section className="rounded-2xl border border-[#DCA2AE] bg-brand-soft/60 p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-foreground">Find a note</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Search titles or content, then narrow by subject or topic.
            </p>
          </div>
          <p className="text-sm font-medium text-brand" aria-live="polite">
            {filteredNotes.length} matching notes
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search
              size={18}
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or content..."
              className="min-h-11 w-full rounded-xl border border-[#DCA2AE] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft"
            />
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value);
              setTopicFilter("");
            }}
            className="min-h-11 rounded-xl border border-[#DCA2AE] bg-white px-3 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft"
          >
            <option value="">All subjects</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>

          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="min-h-11 rounded-xl border border-[#DCA2AE] bg-white px-3 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft"
          >
            <option value="">All topics</option>
            {filteredTopics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>
        </div>

        {/* Sorting */}
        <div className="mt-3 flex justify-end">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="min-h-10 rounded-lg border border-[#DCA2AE] bg-white px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft"
            aria-label="Sort notes"
          >
            <option value="newest">Recently updated</option>
            <option value="oldest">Oldest updated</option>
          </select>
        </div>
      </section>

      {/* Notes grid */}
      {filteredNotes.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className="flex min-w-0 flex-col rounded-2xl border border-[#E7D4DA] bg-white p-5 shadow-sm transition hover:border-[#DCA2AE] hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                  <FileText size={20} />
                </div>

                <span className="text-xs text-slate-400">
                  {new Date(note.updated_at).toLocaleDateString("en-IN")}
                </span>
              </div>

              <h3 className="mt-4 break-words font-bold text-foreground">
                {note.title}
              </h3>

              {/* Render Markdown preview */}
              <div
                className="
                  mt-2 max-h-32 min-h-16 overflow-hidden break-words
                  text-sm leading-6 text-slate-500
                  [&_h1]:mb-1 [&_h1]:mt-2 [&_h1]:text-base [&_h1]:font-bold [&_h1]:text-foreground
                  [&_h2]:mb-1 [&_h2]:mt-2 [&_h2]:text-sm [&_h2]:font-bold [&_h2]:text-violet-800
                  [&_h3]:mb-1 [&_h3]:mt-2 [&_h3]:font-semibold [&_h3]:text-foreground
                  [&_p]:my-1
                  [&_strong]:font-semibold [&_strong]:text-foreground
                  [&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5
                  [&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-5
                  [&_li]:my-0.5
                  [&_blockquote]:border-l-2 [&_blockquote]:border-violet-300 [&_blockquote]:pl-2
                  [&_hr]:my-2 [&_hr]:border-slate-200
                  [&_table]:my-2 [&_table]:text-xs
                  [&_th]:border [&_th]:border-slate-200 [&_th]:bg-violet-50 [&_th]:p-1
                  [&_td]:border [&_td]:border-slate-200 [&_td]:p-1
                  [&_pre]:my-2 [&_pre]:overflow-hidden [&_pre]:rounded-lg [&_pre]:bg-slate-100 [&_pre]:p-2
                  [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:text-xs [&_code]:text-violet-800
                  [&_pre_code]:bg-transparent
                "
              >
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {note.content}
                </ReactMarkdown>
              </div>

              {/* Subject and topic */}
              <div className="mt-4 flex flex-wrap gap-2">
                {note.subject_id && (
                  <span className="rounded-full bg-violet-50 px-3 py-1 text-xs text-violet-700">
                    {subjectNames.get(note.subject_id) || "Subject"}
                  </span>
                )}

                {note.topic_id && (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                    {topicNames.get(note.topic_id) || "Topic"}
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                <Link
                  href={`/notes/${note.id}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-violet-700"
                >
                  <Eye size={16} />
                  Open
                </Link>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/notes/${note.id}/edit`}
                    aria-label="Edit note"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                  >
                    <Pencil size={16} />
                  </Link>

                  <button
                    type="button"
                    onClick={() => deleteNote(note.id)}
                    disabled={deletingId === note.id}
                    aria-label="Delete note"
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
          <FileText className="mx-auto text-violet-500" size={34} />

          <h3 className="mt-4 font-bold text-foreground">
            No notes found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Try another search or create your first study note.
          </p>
        </div>
      )}
    </div>
  );
}

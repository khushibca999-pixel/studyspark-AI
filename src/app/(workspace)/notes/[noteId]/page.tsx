
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import NoteDownload from "@/components/notes/note-download";

import {
  ArrowLeft,
  Pencil,
  FileText,
  CalendarDays,
  Clock3,
  BookOpen,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ noteId: string }>;
};

function formatNoteDate(date: string) {
  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

export default async function NoteDetailPage({ params }: Props) {
  const { noteId } = await params;

  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || typeof userId !== "string" || !userId) {
    redirect("/auth/login");
  }

  const { data: note, error } = await supabase
    .from("notes")
    .select("*")
    .eq("id", noteId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Note detail error:", error.message);
    throw new Error("Unable to load this note.");
  }

  if (!note) notFound();

  const [
    { data: subject },
    { data: topic },
    { data: material },
  ] = await Promise.all([
    note.subject_id
      ? supabase
          .from("subjects")
          .select("id, name")
          .eq("id", note.subject_id)
          .eq("user_id", userId)
          .maybeSingle()
      : Promise.resolve({ data: null }),

    note.topic_id
      ? supabase
          .from("topics")
          .select("id, name")
          .eq("id", note.topic_id)
          .eq("user_id", userId)
          .maybeSingle()
      : Promise.resolve({ data: null }),

    note.material_id
      ? supabase
          .from("materials")
          .select("id, title")
          .eq("id", note.material_id)
          .eq("user_id", userId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  return (
    <main className="min-h-screen bg-[#FFF0F3] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-6">

        <Link
          href="/notes"
          className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-violet-700"
        >
          <ArrowLeft size={17} />
          Back to notes
        </Link>

        {/* Note information */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-semibold text-violet-700">
                  <FileText size={17} />
                  STUDY NOTE
                </div>

                <h1 className="mt-3 break-words text-3xl font-bold text-foreground">
                  {note.title}
                </h1>
              </div>

              <Link
                href={`/notes/${note.id}/edit`}
                className="inline-flex h-fit items-center justify-center gap-2 rounded-xl bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-700 transition hover:bg-violet-100"
              >
                <Pencil size={16} />
                Edit note
              </Link>
            </div>

            {/* Subject and topic */}
            {(subject || topic) && (
              <div className="mt-5 flex flex-wrap gap-2 text-xs">
                {subject && (
                  <span className="rounded-full bg-violet-50 px-3 py-2 font-medium text-violet-700">
                    {subject.name}
                  </span>
                )}

                {topic && (
                  <span className="rounded-full bg-slate-100 px-3 py-2 font-medium text-slate-600">
                    {topic.name}
                  </span>
                )}
              </div>
            )}

            {/* Dates */}
            <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl bg-violet-50/70 p-3">
                <CalendarDays
                  size={18}
                  className="mt-0.5 shrink-0 text-violet-600"
                />
                <div>
                  <p className="text-xs font-semibold text-violet-700">
                    Created
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {formatNoteDate(note.created_at)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-100 p-3">
                <Clock3
                  size={18}
                  className="mt-0.5 shrink-0 text-text-secondary"
                />
                <div>
                  <p className="text-xs font-semibold text-text-secondary">
                    Last updated
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {formatNoteDate(note.updated_at)}
                  </p>
                </div>
              </div>

              {note.generated_at && (
                <div className="flex items-start gap-3 rounded-xl bg-amber-50/70 p-3">
                  <FileText
                    size={18}
                    className="mt-0.5 shrink-0 text-amber-600"
                  />

                  <div>
                    <p className="text-xs font-semibold text-amber-700">
                      AI GENERATED
                    </p>

                    <p className="mt-1 text-sm text-slate-700">
                      {formatNoteDate(note.generated_at)}
                    </p>
                  </div>
                </div>
              )}

            </div>

            {/* Linked material */}
            {material && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#DCA2AE] bg-brand-soft/60 p-4 shadow-sm">
                <BookOpen
                  size={19}
                  className="mt-0.5 shrink-0 text-violet-600"
                />

                <div>
                  <p className="text-xs font-semibold text-violet-700">
                    LINKED STUDY MATERIAL
                  </p>

                  <Link
                    href={`/materials/${material.id}`}
                    className="mt-1 block text-sm font-semibold text-foreground hover:text-violet-700"
                  >
                    {material.title} →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Formatted note content */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">
            <div className="rounded-xl bg-amber-50 p-2.5">
              <BookOpen size={20} className="text-amber-600" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-foreground">
                Your Study Notes
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Organised learning material
              </p>
            </div>
          </div>

          <article
            className="
              break-words text-sm leading-7 text-slate-700
              [&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:border-b [&_h1]:border-violet-100 [&_h1]:pb-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-foreground
              [&_h2]:mb-4 [&_h2]:mt-8 [&_h2]:flex [&_h2]:items-center [&_h2]:gap-2 [&_h2]:rounded-xl [&_h2]:border-l-4 [&_h2]:border-violet-400 [&_h2]:bg-violet-50/70 [&_h2]:px-4 [&_h2]:py-3 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-foreground
              [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-violet-800
              [&_p]:my-3 [&_p]:leading-8
              [&_strong]:font-bold [&_strong]:text-foreground
              [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
              [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6
              [&_li]:pl-1 [&_li::marker]:text-violet-500
              [&_blockquote]:my-5 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-4 [&_blockquote]:border-amber-400 [&_blockquote]:bg-amber-50 [&_blockquote]:px-4 [&_blockquote]:py-3 [&_blockquote]:text-slate-700
              [&_hr]:my-7 [&_hr]:border-slate-200
              [&_table]:my-5 [&_table]:w-full [&_table]:border-collapse [&_table]:text-left [&_table]:text-sm
              [&_thead]:bg-violet-50 [&_th]:border [&_th]:border-violet-100 [&_th]:px-3 [&_th]:py-3 [&_th]:font-semibold [&_th]:text-foreground
              [&_td]:border [&_td]:border-slate-200 [&_td]:px-3 [&_td]:py-3
              [&_tr:nth-child(even)]:bg-slate-50/70
              [&_code]:rounded-md [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-violet-800
              [&_pre]:my-5 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-brand [&_pre]:p-4 [&_pre]:text-sm [&_pre]:leading-7 [&_pre]:text-slate-100
              [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-slate-100
              [&_a]:font-medium [&_a]:text-violet-700 [&_a]:underline [&_a]:underline-offset-2
            "
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {note.content}
            </ReactMarkdown>
          </article>
        </section>

        <NoteDownload title={note.title} content={note.content} />

        <div className="flex justify-end">
          <Link
            href="/notes"
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Return to notes
          </Link>
        </div>

      </div>
    </main>
  );
}

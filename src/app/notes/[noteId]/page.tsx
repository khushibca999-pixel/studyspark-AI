
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Pencil, FileText } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ noteId: string }>;
};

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
      ? supabase.from("subjects")
          .select("id, name")
          .eq("id", note.subject_id)
          .eq("user_id", userId)
          .maybeSingle()
      : Promise.resolve({ data: null }),

    note.topic_id
      ? supabase.from("topics")
          .select("id, name")
          .eq("id", note.topic_id)
          .eq("user_id", userId)
          .maybeSingle()
      : Promise.resolve({ data: null }),

    note.material_id
      ? supabase.from("materials")
          .select("id, title")
          .eq("id", note.material_id)
          .eq("user_id", userId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  return (
    <main className="min-h-screen bg-[#faf7f0] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-6">

        <Link
          href="/notes"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-violet-700"
        >
          <ArrowLeft size={17} />
          Back to notes
        </Link>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

          <div className="flex flex-col justify-between gap-4 sm:flex-row">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-violet-700">
                <FileText size={17} />
                STUDY NOTE
              </div>

              <h1 className="mt-3 break-words text-3xl font-bold text-[#202b46]">
                {note.title}
              </h1>
            </div>

            <Link
              href={`/notes/${note.id}/edit`}
              className="inline-flex h-fit items-center justify-center gap-2 rounded-xl bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-700 hover:bg-violet-100"
            >
              <Pencil size={16} />
              Edit note
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            {subject && (
              <span className="rounded-full bg-violet-50 px-3 py-2 text-violet-700">
                {subject.name}
              </span>
            )}

            {topic && (
              <span className="rounded-full bg-slate-100 px-3 py-2 text-slate-600">
                {topic.name}
              </span>
            )}
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="text-xs text-slate-400">
              Created: {new Date(note.created_at).toLocaleString()}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Last updated: {new Date(note.updated_at).toLocaleString()}
            </p>
          </div>

          {material && (
            <div className="mt-5 rounded-xl bg-violet-50 p-4">
              <p className="text-xs font-semibold text-violet-700">
                LINKED STUDY MATERIAL
              </p>

              <Link
                href={`/materials/${material.id}`}
                className="mt-1 block text-sm font-semibold text-[#202b46] hover:text-violet-700"
              >
                {material.title} →
              </Link>
            </div>
          )}

        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="mb-5 text-lg font-bold text-[#202b46]">
            Note content
          </h2>

          <article className="whitespace-pre-wrap break-words text-sm leading-8 text-slate-700">
            {note.content}
          </article>
        </section>

        <div className="flex justify-end">
          <Link
            href="/notes"
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Return to notes
          </Link>
        </div>

      </div>
    </main>
  );
}

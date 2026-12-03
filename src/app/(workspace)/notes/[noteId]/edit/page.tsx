
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import NoteForm from "@/components/notes/note-form";

type Props = {
  params: Promise<{ noteId: string }>;
};

export default async function EditNotePage({ params }: Props) {
  const { noteId } = await params;

  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || typeof userId !== "string" || !userId) {
    redirect("/auth/login");
  }

  const [
    { data: note, error: noteError },
    { data: subjects, error: subjectsError },
    { data: topics, error: topicsError },
    { data: materials, error: materialsError },
  ] = await Promise.all([
    supabase
      .from("notes")
      .select("*")
      .eq("id", noteId)
      .eq("user_id", userId)
      .maybeSingle(),

    supabase
      .from("subjects")
      .select("id, name")
      .eq("user_id", userId)
      .order("name"),

    supabase
      .from("topics")
      .select("id, name, subject_id")
      .eq("user_id", userId)
      .order("name"),

    supabase
      .from("materials")
      .select("id, title")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  if (noteError) {
    console.error("Edit note error:", noteError.message);
    throw new Error("Unable to load the note.");
  }

  if (!note) notFound();

  if (subjectsError || topicsError || materialsError) {
    throw new Error("Unable to load note relationships.");
  }

  return (
    <main className="min-h-screen bg-[#FFF0F3] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-3xl space-y-6">

        <Link
          href={`/notes/${note.id}`}
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-violet-700"
        >
          <ArrowLeft size={17} />
          Back to note
        </Link>

        <header>
          <p className="text-sm font-semibold text-violet-700">
            STUDY WORKSPACE
          </p>

          <h1 className="mt-2 text-3xl font-bold text-foreground">
            Edit note
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Update your saved study notes.
          </p>
        </header>

        <NoteForm
          note={note}
          subjects={subjects || []}
          topics={topics || []}
          materials={materials || []}
        />

      </div>
    </main>
  );
}

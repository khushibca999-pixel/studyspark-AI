
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import NoteForm from "@/components/notes/note-form";

export default async function NewNotePage() {
  const supabase = await createClient();

  const { data: claimsData, error } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (error || typeof userId !== "string" || !userId) {
    redirect("/auth/login");
  }

  const [
    { data: subjects, error: subjectsError },
    { data: topics, error: topicsError },
    { data: materials, error: materialsError },
  ] = await Promise.all([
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

  if (subjectsError || topicsError || materialsError) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] p-6">
        <p className="mx-auto max-w-3xl rounded-xl bg-red-50 p-4 text-red-700">
          Unable to load the note form data. Please refresh and try again.
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF0F3] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-3xl space-y-6">

        <Link
          href="/notes"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-violet-700"
        >
          <ArrowLeft size={17} />
          Back to notes
        </Link>

        <header>
          <p className="text-sm font-semibold text-violet-700">
            STUDY WORKSPACE
          </p>

          <h1 className="mt-2 text-3xl font-bold text-foreground">
            Create a note
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Write down important concepts and ideas.
          </p>
        </header>

        <NoteForm
          subjects={subjects || []}
          topics={topics || []}
          materials={materials || []}
        />

      </div>
    </main>
  );
}

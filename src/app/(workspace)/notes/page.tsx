
import Link from "next/link";
import { redirect } from "next/navigation";
import { NotebookPen } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import NotesLibrary from "@/components/notes/notes-library";

export default async function NotesPage() {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || typeof userId !== "string" || !userId) {
    redirect("/auth/login");
  }

  const [
    { data: notes, error: notesError },
    { data: subjects, error: subjectsError },
    { data: topics, error: topicsError },
  ] = await Promise.all([
    supabase
      .from("notes")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false }),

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
  ]);

  const hasError = notesError || subjectsError || topicsError;

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-8">

        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-violet-700">
              <NotebookPen size={17} />
              STUDY WORKSPACE
            </p>

            <h1 className="mt-2 text-3xl font-bold text-foreground">
              My Notes
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Create, organize and manage your study notes.
            </p>
          </div>

          <Link
            href="/notes/new"
            className="rounded-xl bg-[#762B3D] px-5 py-3 text-center text-sm font-semibold text-white hover:bg-[#622132]"
          >
            + Create note
          </Link>
        </header>

        {hasError ? (
          <div
            role="alert"
            className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
          >
            Unable to load your notes workspace. Please refresh and try again.
          </div>
        ) : (
          <NotesLibrary
            notes={notes || []}
            subjects={subjects || []}
            topics={topics || []}
          />
        )}

      </div>
    </main>
  );
}

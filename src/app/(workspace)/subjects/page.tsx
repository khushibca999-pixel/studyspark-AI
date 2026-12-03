import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BookOpen, Pencil, Plus, Search, Trash2 } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import {
  createSubjectAction,
  deleteSubjectAction,
  updateSubjectAction,
} from "./actions";
import { subjectColors } from "@/lib/validations/subjects";
import { ConfirmActionForm } from "@/components/shared/confirm-action-form";

type PageProps = {
  searchParams: Promise<{
    error?: string;
    success?: string;
    q?: string;
  }>;
};

export default async function SubjectsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const search = params.q?.trim() ?? "";
  const supabase = await createClient();
  const { data: claimsData, error: authError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (authError || !userId) redirect("/auth/login");

  const { data: subjects, error } = await supabase
    .from("subjects")
    .select("id, name, description, color, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) console.error("Subjects fetch error:", error.message);

  const subjectList = subjects ?? [];
  const searchTerm = search.toLocaleLowerCase();
  const filteredSubjects = subjectList.filter((subject) =>
    `${subject.name} ${subject.description ?? ""}`
      .toLocaleLowerCase()
      .includes(searchTerm),
  );

  return (
    <main className="min-h-screen bg-background px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
      <div className="mx-auto max-w-5xl space-y-7">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-brand">STUDY WORKSPACE</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
              My Subjects
            </h1>
            <p className="mt-2 text-sm text-text-secondary">
              Organize your learning into subjects and topics.
            </p>
          </div>
          <a
            href="#create-subject"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
          >
            <Plus size={19} aria-hidden="true" /> Add subject
          </a>
        </header>

        {params.success && (
          <div role="status" className="rounded-xl border border-success/20 bg-success-soft p-4 text-sm text-success">
            {params.success}
          </div>
        )}
        {params.error && (
          <div role="alert" className="rounded-xl border border-danger/20 bg-danger-soft p-4 text-sm text-danger">
            {params.error}
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-xl border border-danger/20 bg-danger-soft p-4 text-sm text-danger">
            Unable to load subjects. Please refresh the page.
          </div>
        )}

        <section aria-labelledby="subject-list-heading" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="subject-list-heading" className="text-lg font-semibold text-foreground">
                Your learning areas
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                {subjectList.length} {subjectList.length === 1 ? "subject" : "subjects"} created
              </p>
            </div>
            <form action="/subjects" method="get" role="search" className="relative w-full sm:max-w-sm">
              <Search size={17} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="search"
                name="q"
                defaultValue={search}
                placeholder="Search subjects"
                aria-label="Search subjects"
                className="min-h-11 w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-foreground outline-none focus-visible:border-brand"
              />
            </form>
          </div>

          {error ? null : filteredSubjects.length > 0 ? (
            <ul className="divide-y divide-border overflow-visible rounded-2xl border border-border bg-surface">
              {filteredSubjects.map((subject) => (
                <li key={subject.id} className="flex min-w-0 flex-wrap items-center gap-3 p-4 sm:flex-nowrap sm:px-5">
                  <span
                    aria-hidden="true"
                    className="h-10 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: subject.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/subjects/${subject.id}`}
                      className="inline-flex max-w-full items-center gap-2 rounded-sm font-semibold text-foreground hover:text-brand focus-visible:outline-rose"
                    >
                      <span className="truncate">{subject.name}</span>
                      <ArrowRight size={15} aria-hidden="true" className="shrink-0" />
                    </Link>
                    <p className="mt-1 line-clamp-2 text-sm text-text-secondary">
                      {subject.description || "No description added yet."}
                    </p>
                  </div>

                  <div className="ml-auto flex shrink-0 items-center gap-2">
                    <details className="relative">
                      <summary
                        aria-label={`Edit ${subject.name}`}
                        className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg text-text-secondary hover:bg-surface-secondary hover:text-brand focus-visible:outline-rose"
                      >
                        <Pencil size={17} aria-hidden="true" />
                      </summary>
                      <div className="absolute right-0 z-20 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-border bg-surface p-4 shadow-xl">
                        <h3 className="mb-3 font-semibold text-foreground">Edit subject</h3>
                        <form action={updateSubjectAction} className="space-y-3">
                          <input type="hidden" name="subject_id" value={subject.id} />
                          <label className="block text-sm font-medium text-foreground">
                            Name
                            <input name="name" defaultValue={subject.name} required minLength={2} maxLength={60} className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
                          </label>
                          <label className="block text-sm font-medium text-foreground">
                            Description
                            <textarea name="description" defaultValue={subject.description} maxLength={300} rows={2} className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
                          </label>
                          <label className="block text-sm font-medium text-foreground">
                            Color
                            <select name="color" defaultValue={subject.color} className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm">
                              {subjectColors.map((color) => <option key={color} value={color}>{color}</option>)}
                            </select>
                          </label>
                          <button type="submit" className="min-h-10 w-full rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-hover">
                            Save changes
                          </button>
                        </form>
                      </div>
                    </details>

                    <ConfirmActionForm
                      action={deleteSubjectAction}
                      prompt={`Delete “${subject.name}”? This cannot be undone.`}
                    >
                      <input type="hidden" name="subject_id" value={subject.id} />
                      <button
                        type="submit"
                        aria-label={`Delete ${subject.name}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-danger hover:bg-danger-soft focus-visible:outline-rose"
                      >
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </ConfirmActionForm>
                  </div>
                </li>
              ))}
            </ul>
          ) : search ? (
            <div className="rounded-2xl border border-dashed border-border-strong bg-surface px-5 py-10 text-center">
              <h3 className="font-semibold text-foreground">No matching subjects</h3>
              <p className="mt-2 text-sm text-text-secondary">Try another search term.</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border-strong bg-surface px-5 py-10 text-center">
              <BookOpen size={28} aria-hidden="true" className="mx-auto text-brand" />
              <h3 className="mt-4 font-semibold text-foreground">No subjects yet</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm text-text-secondary">
                Create your first subject to start organizing your study materials.
              </p>
              <a href="#create-subject" className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover">
                <Plus size={16} aria-hidden="true" /> Create your first subject
              </a>
            </div>
          )}
        </section>

        <section id="create-subject" className="scroll-mt-6 rounded-2xl border border-border bg-surface p-5 sm:p-7">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-foreground">Create a new subject</h2>
            <p className="mt-1 text-sm text-text-secondary">Add a learning area to your workspace.</p>
          </div>
          <form action={createSubjectAction} className="grid gap-4 sm:grid-cols-2">
            <label htmlFor="subject-name" className="text-sm font-medium text-foreground sm:col-span-2">
              Subject name
              <input id="subject-name" name="name" placeholder="Example: Biology" required minLength={2} maxLength={60} className="mt-2 min-h-11 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none focus-visible:border-brand" />
            </label>
            <label htmlFor="subject-description" className="text-sm font-medium text-foreground sm:col-span-2">
              Description
              <textarea id="subject-description" name="description" placeholder="What do you want to learn in this subject?" rows={3} maxLength={300} className="mt-2 w-full resize-y rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none focus-visible:border-brand" />
            </label>
            <label htmlFor="subject-color" className="text-sm font-medium text-foreground">
              Subject color
              <select id="subject-color" name="color" defaultValue="#762b3d" className="mt-2 min-h-11 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm">
                {subjectColors.map((color) => <option key={color} value={color}>{color}</option>)}
              </select>
            </label>
            <div className="flex items-end">
              <button type="submit" className="min-h-11 w-full rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover sm:w-auto">
                Create subject
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

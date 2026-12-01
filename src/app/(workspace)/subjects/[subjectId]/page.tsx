import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, FileText, Pencil, Plus, Trash2 } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { ConfirmActionForm } from "@/components/shared/confirm-action-form";
import {
  createTopicAction,
  deleteTopicAction,
  updateTopicAction,
} from "../actions";

type PageProps = {
  params: Promise<{ subjectId: string }>;
  searchParams: Promise<{ error?: string; success?: string }>;
};

export default async function SubjectDetailPage({ params, searchParams }: PageProps) {
  const [{ subjectId }, messages] = await Promise.all([params, searchParams]);
  const supabase = await createClient();
  const { data: claimsData, error: authError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (authError || !userId) redirect("/auth/login");

  const { data: subject, error: subjectError } = await supabase
    .from("subjects")
    .select("id, name, description, color, created_at")
    .eq("id", subjectId)
    .eq("user_id", userId)
    .maybeSingle();

  if (subjectError) {
    console.error("Subject detail query failed:", subjectError.message);
    return (
      <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-10">
        <div role="alert" className="mx-auto max-w-4xl rounded-xl border border-danger/20 bg-danger-soft p-5 text-sm text-danger">
          Unable to load this subject. Please refresh the page.
        </div>
      </main>
    );
  }
  if (!subject) notFound();

  const { data: topics, error: topicsError } = await supabase
    .from("topics")
    .select("id, name, description, created_at")
    .eq("subject_id", subjectId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (topicsError) console.error("Topic list query failed:", topicsError.message);
  const topicList = topics ?? [];

  return (
    <main className="min-h-screen bg-background px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
      <div className="mx-auto max-w-5xl space-y-7">
        <Link href="/subjects" className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-medium text-text-secondary hover:text-brand focus-visible:outline-rose">
          <ArrowLeft size={17} aria-hidden="true" /> Back to subjects
        </Link>

        <header className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
          <div className="flex items-start gap-4">
            <span aria-hidden="true" className="mt-1 h-12 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: subject.color }} />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand">Subject workspace</p>
              <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{subject.name}</h1>
              <p className="mt-2 text-sm leading-6 text-text-secondary">{subject.description || "No description added yet."}</p>
              <p className="mt-4 text-sm text-text-muted">{topicList.length} {topicList.length === 1 ? "topic" : "topics"}</p>
            </div>
          </div>
        </header>

        {messages.success && <div role="status" className="rounded-xl border border-success/20 bg-success-soft p-4 text-sm text-success">{messages.success}</div>}
        {messages.error && <div role="alert" className="rounded-xl border border-danger/20 bg-danger-soft p-4 text-sm text-danger">{messages.error}</div>}

        <section aria-labelledby="topics-heading" className="space-y-4">
          <div>
            <h2 id="topics-heading" className="text-xl font-bold text-foreground">Topics</h2>
            <p className="mt-1 text-sm text-text-secondary">Break this subject into smaller learning units.</p>
          </div>

          {topicsError ? (
            <div role="alert" className="rounded-xl border border-danger/20 bg-danger-soft p-4 text-sm text-danger">
              Unable to load topics. Please refresh the page.
            </div>
          ) : topicList.length ? (
            <ul className="divide-y divide-border overflow-visible rounded-2xl border border-border bg-surface">
              {topicList.map((topic) => (
                <li key={topic.id} className="flex min-w-0 flex-wrap items-center gap-3 p-4 sm:flex-nowrap sm:px-5">
                  <FileText size={19} aria-hidden="true" className="shrink-0 text-brand" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/subjects/${subjectId}/topics/${topic.id}`} className="inline-flex max-w-full items-center gap-2 rounded-sm font-semibold text-foreground hover:text-brand focus-visible:outline-rose">
                      <span className="truncate">{topic.name}</span>
                      <ArrowRight size={15} aria-hidden="true" className="shrink-0" />
                    </Link>
                    <p className="mt-1 line-clamp-2 text-sm text-text-secondary">{topic.description || "No description added yet."}</p>
                  </div>

                  <div className="ml-auto flex shrink-0 items-center gap-2">
                    <details className="relative">
                      <summary aria-label={`Edit ${topic.name}`} className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg text-text-secondary hover:bg-surface-secondary hover:text-brand focus-visible:outline-rose">
                        <Pencil size={17} aria-hidden="true" />
                      </summary>
                      <div className="absolute right-0 z-20 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-border bg-surface p-4 shadow-xl">
                        <h3 className="mb-3 font-semibold text-foreground">Edit topic</h3>
                        <form action={updateTopicAction} className="space-y-3">
                          <input type="hidden" name="topic_id" value={topic.id} />
                          <input type="hidden" name="subject_id" value={subjectId} />
                          <label className="block text-sm font-medium text-foreground">
                            Name
                            <input name="name" defaultValue={topic.name} required minLength={2} maxLength={60} className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
                          </label>
                          <label className="block text-sm font-medium text-foreground">
                            Description
                            <textarea name="description" defaultValue={topic.description} rows={3} maxLength={300} className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
                          </label>
                          <button type="submit" className="min-h-10 w-full rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-hover">Save changes</button>
                        </form>
                      </div>
                    </details>

                    <ConfirmActionForm action={deleteTopicAction} prompt={`Delete topic “${topic.name}”? This cannot be undone.`}>
                      <input type="hidden" name="topic_id" value={topic.id} />
                      <input type="hidden" name="subject_id" value={subjectId} />
                      <button type="submit" aria-label={`Delete ${topic.name}`} className="flex h-10 w-10 items-center justify-center rounded-lg text-danger hover:bg-danger-soft focus-visible:outline-rose">
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </ConfirmActionForm>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-border-strong bg-surface px-5 py-10 text-center">
              <FileText size={26} aria-hidden="true" className="mx-auto text-brand" />
              <h3 className="mt-4 font-semibold text-foreground">No topics yet</h3>
              <p className="mt-2 text-sm text-text-secondary">Add your first topic to this subject.</p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-foreground">Add a topic</h2>
            <p className="mt-1 text-sm text-text-secondary">Create a new topic inside {subject.name}.</p>
          </div>
          <form action={createTopicAction} className="space-y-4">
            <input type="hidden" name="subject_id" value={subjectId} />
            <label htmlFor="topic-name" className="block text-sm font-medium text-foreground">
              Topic name
              <input id="topic-name" name="name" placeholder="Example: Cell structure" required minLength={2} maxLength={60} className="mt-2 min-h-11 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none focus-visible:border-brand" />
            </label>
            <label htmlFor="topic-description" className="block text-sm font-medium text-foreground">
              Description
              <textarea id="topic-description" name="description" placeholder="What will you study in this topic?" rows={3} maxLength={300} className="mt-2 w-full resize-y rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none focus-visible:border-brand" />
            </label>
            <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover">
              <Plus size={17} aria-hidden="true" /> Add topic
            </button>
          </form>
        </section>

        <div className="flex flex-wrap gap-3 text-sm">
          <Link href="/materials" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-text-secondary hover:text-brand"><BookOpen size={16} aria-hidden="true" /> Materials</Link>
          <Link href="/notes" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-text-secondary hover:text-brand">Notes</Link>
        </div>
      </div>
    </main>
  );
}

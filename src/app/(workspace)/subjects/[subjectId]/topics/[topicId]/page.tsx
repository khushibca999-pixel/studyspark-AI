
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FileText,
  NotebookPen,
} from "lucide-react";
import { z } from "zod";

import RevisionTopicButton from "@/components/revision/revision-topic-button";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ subjectId: string; topicId: string }>;
};

export default async function TopicWorkspacePage({ params }: PageProps) {
  const { subjectId, topicId } = await params;

  // Validate route parameters before querying Supabase.
  if (
    !z.uuid().safeParse(subjectId).success ||
    !z.uuid().safeParse(topicId).success
  ) {
    notFound();
  }

  const supabase = await createClient();

  // Authenticate the current user.
  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect("/auth/login");
  }

  // Fetch the subject and topic, ensuring they belong to this user.
  const [subjectResult, topicResult] = await Promise.all([
    supabase
      .from("subjects")
      .select("id, name")
      .eq("id", subjectId)
      .eq("user_id", userId)
      .maybeSingle(),

    supabase
      .from("topics")
      .select("id, name, description")
      .eq("id", topicId)
      .eq("subject_id", subjectId)
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  if (subjectResult.error || topicResult.error) {
    console.error(
      "Topic workspace header query failed:",
      subjectResult.error?.message,
      topicResult.error?.message
    );

    return <WorkspaceError />;
  }

  if (!subjectResult.data || !topicResult.data) {
    notFound();
  }

  // Fetch materials, notes, and the topic's revision status.
  const [materialsResult, notesResult, revisionResult] =
    await Promise.all([
      supabase
        .from("materials")
        .select("id, title, material_type, created_at")
        .eq("topic_id", topicId)
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),

      supabase
        .from("notes")
        .select("id, title, updated_at")
        .eq("topic_id", topicId)
        .eq("user_id", userId)
        .order("updated_at", { ascending: false }),

      supabase
        .from("revision_topics")
        .select("id, is_active")
        .eq("topic_id", topicId)
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

  if (
    materialsResult.error ||
    notesResult.error ||
    revisionResult.error
  ) {
    console.error(
      "Topic workspace content query failed:",
      materialsResult.error?.message,
      notesResult.error?.message,
      revisionResult.error?.message
    );

    return <WorkspaceError />;
  }

  const materials = materialsResult.data ?? [];
  const notes = notesResult.data ?? [];

  const subject = subjectResult.data;
  const topic = topicResult.data;

  // An inactive revision record is treated as not currently added.
  const isAddedToRevision = revisionResult.data?.is_active ?? false;

  return (
    <main className="min-h-screen bg-background px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
      <div className="mx-auto max-w-5xl space-y-7">
        {/* Breadcrumb navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-text-secondary"
        >
          <Link
            href="/dashboard"
            className="rounded-sm hover:text-brand focus-visible:outline-rose"
          >
            Dashboard
          </Link>

          <span aria-hidden="true">/</span>

          <Link
            href="/subjects"
            className="rounded-sm hover:text-brand focus-visible:outline-rose"
          >
            Subjects
          </Link>

          <span aria-hidden="true">/</span>

          <Link
            href={`/subjects/${subject.id}`}
            className="max-w-[12rem] truncate rounded-sm hover:text-brand focus-visible:outline-rose"
          >
            {subject.name}
          </Link>

          <span aria-hidden="true">/</span>

          <span
            aria-current="page"
            className="max-w-[12rem] truncate font-medium text-foreground"
          >
            {topic.name}
          </span>
        </nav>

        {/* Topic header */}
        <header className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
          <Link
            href={`/subjects/${subject.id}`}
            className="inline-flex min-h-9 items-center gap-2 rounded-sm text-sm font-medium text-text-secondary hover:text-brand focus-visible:outline-rose"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to {subject.name}
          </Link>

          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-brand">
            Topic workspace
          </p>

          <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {topic.name}
          </h1>

          <p className="mt-2 text-sm font-medium text-text-secondary">
            {subject.name}
          </p>

          <p className="mt-3 max-w-3xl whitespace-pre-wrap text-sm leading-6 text-text-secondary">
            {topic.description || "No description added yet."}
          </p>

          {/* Add or remove this topic from Revision */}
          <div className="mt-5">
            <RevisionTopicButton
              subjectId={subject.id}
              topicId={topic.id}
              initiallyAdded={isAddedToRevision}
            />
          </div>
        </header>

        {/* Materials section */}
        <section
          aria-labelledby="topic-materials-heading"
          className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="topic-materials-heading"
                className="text-lg font-bold text-foreground"
              >
                Materials
              </h2>

              <p className="mt-1 text-sm text-text-secondary">
                Study resources linked to this topic.
              </p>
            </div>

            <Link
              href="/materials"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-brand hover:bg-brand-soft focus-visible:outline-rose"
            >
              <BookOpen size={16} aria-hidden="true" />
              Add material
            </Link>
          </div>

          {materials.length ? (
            <ul className="divide-y divide-border">
              {materials.map((material) => (
                <li key={material.id}>
                  <Link
                    href={`/materials/${material.id}`}
                    className="flex min-h-14 min-w-0 items-center gap-3 py-3 text-sm focus-visible:outline-rose"
                  >
                    <FileText
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 text-brand"
                    />

                    <span className="min-w-0 flex-1 truncate font-medium text-foreground hover:text-brand">
                      {material.title}
                    </span>

                    <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand">
                      {material.material_type === "pdf" ? "PDF" : "Text"}
                    </span>

                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="shrink-0 text-text-muted"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-border-strong px-4 py-8 text-center">
              <FileText
                size={24}
                aria-hidden="true"
                className="mx-auto text-brand"
              />

              <h3 className="mt-3 text-sm font-semibold text-foreground">
                No materials for this topic yet
              </h3>

              <p className="mt-1 text-sm text-text-secondary">
                Add a material and select this subject and topic to link it
                here.
              </p>

              <Link
                href="/materials"
                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-brand hover:bg-brand-soft focus-visible:outline-rose"
              >
                Add material
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>

        {/* Notes section */}
        <section
          aria-labelledby="topic-notes-heading"
          className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="topic-notes-heading"
                className="text-lg font-bold text-foreground"
              >
                Notes
              </h2>

              <p className="mt-1 text-sm text-text-secondary">
                Saved notes linked to this topic.
              </p>
            </div>

            <Link
              href="/notes/new"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-brand hover:bg-brand-soft focus-visible:outline-rose"
            >
              <NotebookPen size={16} aria-hidden="true" />
              Add note
            </Link>
          </div>

          {notes.length ? (
            <ul className="divide-y divide-border">
              {notes.map((note) => (
                <li key={note.id}>
                  <Link
                    href={`/notes/${note.id}`}
                    className="flex min-h-14 min-w-0 items-center gap-3 py-3 text-sm focus-visible:outline-rose"
                  >
                    <NotebookPen
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 text-brand"
                    />

                    <span className="min-w-0 flex-1 truncate font-medium text-foreground hover:text-brand">
                      {note.title}
                    </span>

                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="shrink-0 text-text-muted"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-border-strong px-4 py-8 text-center">
              <NotebookPen
                size={24}
                aria-hidden="true"
                className="mx-auto text-brand"
              />

              <h3 className="mt-3 text-sm font-semibold text-foreground">
                No notes for this topic yet
              </h3>

              <p className="mt-1 text-sm text-text-secondary">
                Create a note and choose this subject and topic to link it
                here.
              </p>

              <Link
                href="/notes/new"
                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-brand hover:bg-brand-soft focus-visible:outline-rose"
              >
                Create a note
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function WorkspaceError() {
  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-10">
      <div
        role="alert"
        className="mx-auto max-w-4xl rounded-xl border border-danger/20 bg-danger-soft p-5 text-sm text-danger"
      >
        Unable to load this topic workspace. Please refresh the page.
      </div>
    </main>
  );
}

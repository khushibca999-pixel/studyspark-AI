import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import {
  ArrowLeft,
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  FileText,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

import {
  createTopicAction,
  updateTopicAction,
  deleteTopicAction,
} from "../actions";

type PageProps = {
  params: Promise<{
    subjectId: string;
  }>;

  searchParams: Promise<{
    error?: string;
    success?: string;
  }>;
};

export default async function SubjectDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { subjectId } = await params;
  const messages = await searchParams;

  const supabase = await createClient();

  // 1. Verify authenticated user.

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect("/auth/login");
  }

  // 2. Fetch this user's subject only.

  const { data: subject, error: subjectError } = await supabase
    .from("subjects")
    .select("id, name, description, color, created_at")
    .eq("id", subjectId)
    .eq("user_id", userId)
    .maybeSingle();

  if (subjectError) {
    console.error("Subject detail error:", subjectError.message);
  }

  if (!subject) {
    notFound();
  }

  // 3. Fetch topics belonging to this subject and user.

  const { data: topics, error: topicsError } = await supabase
    .from("topics")
    .select("id, name, description, created_at")
    .eq("subject_id", subjectId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (topicsError) {
    console.error("Topics fetch error:", topicsError.message);
  }

  const topicList = topics || [];

  return (
    <main className="min-h-screen bg-[#faf7f0] px-4 py-8 sm:px-8">

      <div className="mx-auto max-w-5xl space-y-8">

        {/* BACK NAVIGATION */}

        <Link
          href="/subjects"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-violet-700"
        >
          <ArrowLeft size={17} />
          Back to subjects
        </Link>


        {/* SUBJECT HEADER */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">

            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: `${subject.color}18`,
                color: subject.color,
              }}
            >
              <BookOpen size={28} />
            </div>

            <div className="flex-1">

              <p className="text-xs font-semibold uppercase tracking-wider text-violet-700">
                Subject workspace
              </p>

              <h1 className="mt-2 text-3xl font-bold text-[#202b46]">
                {subject.name}
              </h1>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {subject.description || "No description added yet."}
              </p>

              <p className="mt-4 text-sm text-slate-400">
                {topicList.length}{" "}
                {topicList.length === 1 ? "topic" : "topics"}
              </p>

            </div>
          </div>

        </section>


        {/* FEEDBACK */}

        {messages.success && (
          <div
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
          >
            {messages.success}
          </div>
        )}

        {messages.error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            {messages.error}
          </div>
        )}


        {/* TOPICS HEADER */}

        <section className="space-y-5">

          <div>
            <h2 className="text-xl font-bold text-[#202b46]">
              Topics
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Break this subject into smaller learning units.
            </p>
          </div>


          {/* TOPIC FETCH ERROR */}

          {topicsError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              Unable to load topics. Please refresh the page.
            </div>
          )}


          {/* TOPIC CARDS */}

          {topicList.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">

              {topicList.map((topic) => (
                <article
                  key={topic.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >

                  <div className="flex items-start justify-between">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                      <FileText size={20} />
                    </div>

                    <div className="flex items-center gap-2">

                      {/* EDIT TOPIC */}

                      <details className="relative">
                        <summary
                          aria-label={`Edit ${topic.name}`}
                          className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                        >
                          <Pencil size={16} />
                        </summary>

                        <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">

                          <h3 className="mb-3 font-semibold text-[#202b46]">
                            Edit topic
                          </h3>

                          <form
                            action={updateTopicAction}
                            className="space-y-3"
                          >

                            <input
                              type="hidden"
                              name="topic_id"
                              value={topic.id}
                            />

                            <input
                              type="hidden"
                              name="subject_id"
                              value={subjectId}
                            />

                            <input
                              name="name"
                              defaultValue={topic.name}
                              required
                              minLength={2}
                              maxLength={60}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                            />

                            <textarea
                              name="description"
                              defaultValue={topic.description}
                              rows={3}
                              maxLength={300}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                            />

                            <button
                              type="submit"
                              className="w-full rounded-lg bg-[#7754c8] px-3 py-2 text-sm font-semibold text-white"
                            >
                              Save changes
                            </button>

                          </form>

                        </div>
                      </details>


                      {/* DELETE TOPIC */}

                      <form action={deleteTopicAction}>

                        <input
                          type="hidden"
                          name="topic_id"
                          value={topic.id}
                        />

                        <input
                          type="hidden"
                          name="subject_id"
                          value={subjectId}
                        />

                        <button
                          type="submit"
                          aria-label={`Delete ${topic.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>

                      </form>

                    </div>

                  </div>


                  <h3 className="mt-4 font-bold text-[#202b46]">
                    {topic.name}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {topic.description || "No description added yet."}
                  </p>

                </article>
              ))}

            </div>
          )}


          {/* EMPTY TOPICS */}

          {topicList.length === 0 && !topicsError && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                <FileText size={26} />
              </div>

              <h3 className="mt-4 font-bold text-[#202b46]">
                No topics yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Add your first topic to this subject.
              </p>

            </div>
          )}

        </section>


        {/* CREATE TOPIC */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

          <div className="mb-5">

            <h2 className="text-xl font-bold text-[#202b46]">
              Add a topic
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Create a new topic inside {subject.name}.
            </p>

          </div>


          <form
            action={createTopicAction}
            className="space-y-4"
          >

            <input
              type="hidden"
              name="subject_id"
              value={subjectId}
            />


            <div>
              <label
                htmlFor="topic-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Topic name
              </label>

              <input
                id="topic-name"
                name="name"
                placeholder="Example: Python functions"
                required
                minLength={2}
                maxLength={60}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
              />
            </div>


            <div>
              <label
                htmlFor="topic-description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Description
              </label>

              <textarea
                id="topic-description"
                name="description"
                placeholder="What will you study in this topic?"
                rows={3}
                maxLength={300}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
              />
            </div>


            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#7754c8] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6744b7]"
            >
              <Plus size={17} />
              Add topic
            </button>

          </form>

        </section>

      </div>
    </main>
  );
}
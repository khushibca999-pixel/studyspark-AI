import Link from "next/link";
import { redirect } from "next/navigation";

import {
  Plus,
  BookOpen,
  Code2,
  Database,
  Brain,
  Palette,
  Trash2,
  Pencil,
  ArrowRight,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

import {
  createSubjectAction,
  updateSubjectAction,
  deleteSubjectAction,
} from "./actions";

import { subjectColors } from "@/lib/validations/subjects";

type PageProps = {
  searchParams: Promise<{
    error?: string;
    success?: string;
  }>;
};

export default async function SubjectsPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;

  const supabase = await createClient();

  // Verify the current user.

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect("/auth/login");
  }

  // Fetch only the current user's subjects.

  const { data: subjects, error } = await supabase
    .from("subjects")
    .select("id, name, description, color, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Subjects fetch error:", error.message);
  }

  const subjectList = subjects || [];

  const colorIcons = [
    Code2,
    Database,
    Brain,
    Palette,
    BookOpen,
    Code2,
  ];

  return (
    <main className="min-h-screen bg-[#faf7f0] px-4 py-8 sm:px-8">

      <div className="mx-auto max-w-6xl space-y-8">

        {/* HEADER */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="text-sm font-medium text-violet-700">
              STUDY WORKSPACE
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#202b46]">
              My Subjects
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Organize your learning into subjects and topics.
            </p>
          </div>

          <a
            href="#create-subject"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7754c8] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6744b7]"
          >
            <Plus size={18} />
            Add subject
          </a>

        </div>


        {/* FEEDBACK MESSAGES */}

        {params.success && (
          <div
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
          >
            {params.success}
          </div>
        )}

        {params.error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            {params.error}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            Unable to load subjects. Please refresh the page.
          </div>
        )}


        {/* SUBJECT COUNT */}

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#202b46]">
              Your learning areas
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {subjectList.length}{" "}
              {subjectList.length === 1 ? "subject" : "subjects"} created
            </p>
          </div>
        </div>


        {/* SUBJECT CARDS */}

        {subjectList.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {subjectList.map((subject, index) => {
              const Icon = colorIcons[index % colorIcons.length];

              return (
                <article
                  key={subject.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >

                  <div className="flex items-start justify-between">

                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: `${subject.color}18`,
                        color: subject.color,
                      }}
                    >
                      <Icon size={23} />
                    </div>

                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor: subject.color,
                      }}
                    />

                  </div>


                  <h3 className="mt-5 text-lg font-bold text-[#202b46]">
                    {subject.name}
                  </h3>

                  <p className="mt-2 min-h-10 text-sm leading-6 text-slate-500">
                    {subject.description || "No description added yet."}
                  </p>


                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                    <Link
                      href={`/subjects/${subject.id}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 hover:text-violet-900"
                    >
                      Open subject
                      <ArrowRight size={16} />
                    </Link>

                    <div className="flex items-center gap-2">

                      <details className="relative">
                        <summary
                          aria-label={`Edit ${subject.name}`}
                          className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                        >
                          <Pencil size={16} />
                        </summary>

                        <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">

                          <h4 className="mb-3 font-semibold text-[#202b46]">
                            Edit subject
                          </h4>

                          <form
                            action={updateSubjectAction}
                            className="space-y-3"
                          >
                            <input
                              type="hidden"
                              name="subject_id"
                              value={subject.id}
                            />

                            <input
                              name="name"
                              defaultValue={subject.name}
                              required
                              minLength={2}
                              maxLength={60}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                            />

                            <textarea
                              name="description"
                              defaultValue={subject.description}
                              maxLength={300}
                              rows={2}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                            />

                            <select
                              name="color"
                              defaultValue={subject.color}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                            >
                              {subjectColors.map((color) => (
                                <option key={color} value={color}>
                                  {color}
                                </option>
                              ))}
                            </select>

                            <button
                              type="submit"
                              className="w-full rounded-lg bg-[#7754c8] px-3 py-2 text-sm font-semibold text-white"
                            >
                              Save changes
                            </button>

                          </form>
                        </div>
                      </details>


                      <form action={deleteSubjectAction}>
                        <input
                          type="hidden"
                          name="subject_id"
                          value={subject.id}
                        />

                        <button
                          type="submit"
                          aria-label={`Delete ${subject.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </form>

                    </div>
                  </div>

                </article>
              );
            })}

          </div>
        )}


        {/* EMPTY STATE */}

        {subjectList.length === 0 && !error && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
              <BookOpen size={30} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-[#202b46]">
              No subjects yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Create your first subject to start organizing your study materials.
            </p>

            <a
              href="#create-subject"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#7754c8] px-5 py-3 text-sm font-semibold text-white"
            >
              <Plus size={17} />
              Create your first subject
            </a>

          </div>
        )}


        {/* CREATE SUBJECT FORM */}

        <section
          id="create-subject"
          className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
        >

          <div className="mb-5">
            <h2 className="text-xl font-bold text-[#202b46]">
              Create a new subject
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Add a learning area to your workspace.
            </p>
          </div>


          <form
            action={createSubjectAction}
            className="grid gap-4 sm:grid-cols-2"
          >

            <div className="sm:col-span-2">
              <label
                htmlFor="subject-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Subject name
              </label>

              <input
                id="subject-name"
                name="name"
                placeholder="Example: Programming"
                required
                minLength={2}
                maxLength={60}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
              />
            </div>


            <div className="sm:col-span-2">
              <label
                htmlFor="subject-description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Description
              </label>

              <textarea
                id="subject-description"
                name="description"
                placeholder="What do you want to learn in this subject?"
                rows={3}
                maxLength={300}
                className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
              />
            </div>


            <div>
              <label
                htmlFor="subject-color"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Subject color
              </label>

              <select
                id="subject-color"
                name="color"
                defaultValue="#7754c8"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
              >
                {subjectColors.map((color) => (
                  <option key={color} value={color}>
                    {color}
                  </option>
                ))}
              </select>
            </div>


            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-xl bg-[#7754c8] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6744b7]"
              >
                Create subject
              </button>
            </div>

          </form>
        </section>

      </div>
    </main>
  );
}
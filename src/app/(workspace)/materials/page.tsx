import Link from "next/link";
import { redirect } from "next/navigation";

import {
  FileText,
  File,
  Upload,
  BookOpen,
  Trash2,
  Eye,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

import MaterialForm from "@/components/materials/material-form";
import { deleteMaterialAction } from "./actions";

type PageProps = {
  searchParams: Promise<{
    error?: string;
    success?: string;
  }>;
};

export default async function MaterialsPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;

  const supabase = await createClient();

  // Authentication

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect("/auth/login");
  }


  // Fetch subjects

  const { data: subjects, error: subjectsError } =
    await supabase
      .from("subjects")
      .select("id, name")
      .eq("user_id", userId)
      .order("name");


  // Fetch topics

  const { data: topics, error: topicsError } =
    await supabase
      .from("topics")
      .select("id, name, subject_id")
      .eq("user_id", userId)
      .order("name");


  // Fetch materials

  const { data: materials, error: materialsError } =
    await supabase
      .from("materials")
      .select(
        "id, title, material_type, subject_id, topic_id, original_file_name, file_size_bytes, page_count, created_at"
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });


  const subjectList = subjects || [];
  const topicList = topics || [];
  const materialList = materials || [];

  const subjectNames = new Map(
    subjectList.map((subject) => [
      subject.id,
      subject.name,
    ])
  );

  const topicNames = new Map(
    topicList.map((topic) => [
      topic.id,
      topic.name,
    ])
  );


  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-8 sm:px-8">

      <div className="mx-auto max-w-6xl space-y-8">


        {/* HEADER */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="text-sm font-medium text-violet-700">
              STUDY WORKSPACE
            </p>

            <h1 className="mt-2 text-3xl font-bold text-foreground">
              Study Materials
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Collect your notes and PDFs in one place.
            </p>
          </div>

          <Link
            href="/subjects"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-foreground hover:bg-slate-50"
          >
            <BookOpen size={18} />
            My subjects
          </Link>

        </div>


        {/* FEEDBACK */}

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


        {/* FETCH ERRORS */}

        {subjectsError && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            Unable to load subjects.
          </p>
        )}

        {topicsError && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            Unable to load topics.
          </p>
        )}

        {materialsError && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            Unable to load materials.
          </p>
        )}


        {/* ADD MATERIAL */}

        <MaterialForm
          subjects={subjectList}
          topics={topicList}
        />


        {/* MATERIAL LIBRARY */}

        <section className="space-y-5">

          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">
                Your library
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {materialList.length} saved{" "}
                {materialList.length === 1
                  ? "material"
                  : "materials"}
              </p>
            </div>
          </div>


          {/* MATERIAL CARDS */}

          {materialList.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {materialList.map((material) => {
                const isPdf =
                  material.material_type === "pdf";

                return (
                  <article
                    key={material.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >

                    <div className="flex items-start justify-between">

                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                          isPdf
                            ? "bg-red-50 text-red-600"
                            : "bg-violet-50 text-violet-700"
                        }`}
                      >
                        {isPdf ? (
                          <File size={24} />
                        ) : (
                          <FileText size={24} />
                        )}
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          isPdf
                            ? "bg-red-50 text-red-700"
                            : "bg-violet-50 text-violet-700"
                        }`}
                      >
                        {isPdf ? "PDF" : "TEXT"}
                      </span>

                    </div>


                    <h3 className="mt-4 break-words font-bold text-foreground">
                      {material.title}
                    </h3>

                    {isPdf && material.original_file_name && (
                      <p className="mt-1 break-all text-xs text-slate-400">
                        {material.original_file_name}
                      </p>
                    )}


                    <div className="mt-3 space-y-1 text-sm text-slate-500">

                      <p>
                        Subject:{" "}
                        {subjectNames.get(material.subject_id) || "Unknown"}
                      </p>

                      <p>
                        Topic:{" "}
                        {material.topic_id
                          ? topicNames.get(material.topic_id) || "Unknown"
                          : "Not assigned"}
                      </p>

                      {isPdf && (
                        <p>
                          {material.page_count || "?"} pages
                        </p>
                      )}

                    </div>


                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                      <Link
                        href={`/materials/${material.id}`}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 hover:text-violet-900"
                      >
                        <Eye size={16} />
                        Open
                      </Link>


                      <form action={deleteMaterialAction}>
                        <input
                          type="hidden"
                          name="material_id"
                          value={material.id}
                        />

                        <button
                          type="submit"
                          aria-label={`Delete ${material.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </form>

                    </div>

                  </article>
                );
              })}

            </div>
          )}


          {/* EMPTY STATE */}

          {materialList.length === 0 && !materialsError && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                <Upload size={28} />
              </div>

              <h3 className="mt-5 font-bold text-foreground">
                Your library is empty
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Add text notes or upload your first PDF to start building your study library.
              </p>

            </div>
          )}

        </section>

      </div>

    </main>
  );
}
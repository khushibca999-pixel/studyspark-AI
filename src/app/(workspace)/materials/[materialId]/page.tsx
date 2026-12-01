import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import {
  ArrowLeft,
  FileText,
  Download,
  BookOpen,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{
    materialId: string;
  }>;
};

export default async function MaterialDetailPage({
  params,
}: PageProps) {
  const { materialId } = await params;

  const supabase = await createClient();


  // 1. Authentication

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect("/auth/login");
  }


  // 2. Fetch material owned by this user

  const { data: material, error } = await supabase
    .from("materials")
    .select("*")
    .eq("id", materialId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Material detail error:", error.message);
  }

  if (!material) {
    notFound();
  }


  // 3. Fetch subject name

  const { data: subject } = await supabase
    .from("subjects")
    .select("id, name")
    .eq("id", material.subject_id)
    .eq("user_id", userId)
    .maybeSingle();


  // 4. Fetch topic name if assigned

  let topicName: string | null = null;

  if (material.topic_id) {
    const { data: topic } = await supabase
      .from("topics")
      .select("id, name")
      .eq("id", material.topic_id)
      .eq("user_id", userId)
      .maybeSingle();

    topicName = topic?.name || null;
  }


  // 5. Create a temporary private PDF download URL

  let downloadUrl: string | null = null;

  if (material.storage_path) {
    const { data: signedUrlData, error: signedUrlError } =
      await supabase.storage
        .from("study-materials")
        .createSignedUrl(material.storage_path, 60);

    if (signedUrlError) {
      console.error("Signed URL error:", signedUrlError.message);
    }

    downloadUrl = signedUrlData?.signedUrl || null;
  }


  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-8 sm:px-8">

      <div className="mx-auto max-w-4xl space-y-6">


        {/* BACK */}

        <Link
          href="/materials"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-violet-700"
        >
          <ArrowLeft size={17} />
          Back to materials
        </Link>


        {/* HEADER */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

          <div className="flex items-start gap-4">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
              <FileText size={24} />
            </div>

            <div className="min-w-0 flex-1">

              <span className="text-xs font-semibold uppercase tracking-wider text-violet-700">
                Study material
              </span>

              <h1 className="mt-2 break-words text-2xl font-bold text-foreground">
                {material.title}
              </h1>

              <div className="mt-3 space-y-1 text-sm text-slate-500">
                <p>
                  Subject: {subject?.name || "Unknown"}
                </p>

                <p>
                  Topic: {topicName || "Not assigned"}
                </p>

                <p>
                  Type:{" "}
                  {material.material_type === "pdf"
                    ? "PDF document"
                    : "Text notes"}
                </p>

                {material.material_type === "pdf" && (
                  <>
                    <p>
                      Pages: {material.page_count || "Unknown"}
                    </p>

                    <p>
                      File size:{" "}
                      {material.file_size_bytes
                        ? `${(material.file_size_bytes / 1024 / 1024).toFixed(2)} MB`
                        : "Unknown"}
                    </p>
                  </>
                )}
              </div>


              {/* DOWNLOAD PDF */}

              {downloadUrl && (
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#762B3D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#622132]"
                >
                  <Download size={17} />
                  Download original PDF
                </a>
              )}

            </div>

          </div>

        </section>


        {/* EXTRACTED / SAVED CONTENT */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

          <div className="mb-5 flex items-center gap-2">
            <BookOpen size={20} className="text-violet-700"/>

            <h2 className="text-lg font-bold text-foreground">
              Study content
            </h2>
          </div>


          {material.content ? (
            <article className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
              {material.content}
            </article>
          ) : (
            <p className="text-sm text-slate-500">
              No text content is available for this material.
            </p>
          )}

        </section>


        {/* FOOTER */}

        <div className="flex justify-end">
          <Link
            href="/materials"
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Return to library
          </Link>
        </div>

      </div>

    </main>
  );
}
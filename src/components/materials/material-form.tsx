"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileText, Loader2 } from "lucide-react";

type Topic = {
  id: string;
  name: string;
  subject_id: string;
};

type Subject = {
  id: string;
  name: string;
};

export default function MaterialForm({
  subjects,
  topics,
}: {
  subjects: Subject[];
  topics: Topic[];
}) {
  const router = useRouter();

  const [type, setType] = useState<"text" | "pdf">("text");
  const [subjectId, setSubjectId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const filteredTopics = topics.filter(
    (topic) => topic.subject_id === subjectId
  );


  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!subjectId) {
      setError("Please select a subject.");
      return;
    }

    if (type === "pdf" && !file) {
      setError("Please select a PDF file.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("type", type);
      formData.append("title", title);
      formData.append("subjectId", subjectId);
      formData.append("topicId", topicId);

      if (type === "text") {
        formData.append("text", text);
      }

      if (type === "pdf" && file) {
        formData.append("file", file);
      }

      const response = await fetch("/api/materials", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to save material."
        );
      }

      setSuccess(result.message || "Material saved successfully.");

      setTitle("");
      setText("");
      setFile(null);
      setTopicId("");

      const fileInput = document.getElementById(
        "material-file"
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }

      router.refresh();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }


  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

      <div className="mb-6">
        <h2 className="text-xl font-bold text-foreground">
          Add study material
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Save your notes or upload a PDF.
        </p>
      </div>


      {/* TYPE SELECTOR */}

      <div className="mb-6 grid grid-cols-2 gap-3">

        <button
          type="button"
          onClick={() => {
            setType("text");
            setFile(null);
            setError("");
          }}
          className={`rounded-xl border p-4 text-left transition ${
            type === "text"
              ? "border-violet-500 bg-violet-50 text-violet-800"
              : "border-slate-200 hover:bg-slate-50"
          }`}
        >
          <FileText size={22} />

          <p className="mt-2 font-semibold">
            Text / Notes
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Paste your study material
          </p>
        </button>


        <button
          type="button"
          onClick={() => {
            setType("pdf");
            setText("");
            setError("");
          }}
          className={`rounded-xl border p-4 text-left transition ${
            type === "pdf"
              ? "border-violet-500 bg-violet-50 text-violet-800"
              : "border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Upload size={22} />

          <p className="mt-2 font-semibold">
            PDF upload
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Upload a document
          </p>
        </button>

      </div>


      {/* FORM */}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {/* TITLE */}

        <div>
          <label
            htmlFor="material-title"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Material title
          </label>

          <input
            id="material-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Example: Python functions notes"
            required
            minLength={2}
            maxLength={120}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          />
        </div>


        {/* SUBJECT */}

        <div>
          <label
            htmlFor="material-subject"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Subject
          </label>

          <select
            id="material-subject"
            value={subjectId}
            onChange={(event) => {
              setSubjectId(event.target.value);
              setTopicId("");
            }}
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            <option value="">
              Select subject
            </option>

            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>


        {/* TOPIC */}

        <div>
          <label
            htmlFor="material-topic"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Topic (optional)
          </label>

          <select
            id="material-topic"
            value={topicId}
            onChange={(event) => setTopicId(event.target.value)}
            disabled={!subjectId || filteredTopics.length === 0}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm disabled:bg-slate-100"
          >
            <option value="">
              No topic / Select topic
            </option>

            {filteredTopics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>

          {!subjectId && (
            <p className="mt-1 text-xs text-slate-400">
              Select a subject first.
            </p>
          )}

          {subjectId && filteredTopics.length === 0 && (
            <p className="mt-1 text-xs text-slate-400">
              This subject has no topics yet.
            </p>
          )}
        </div>


        {/* TEXT MODE */}

        {type === "text" && (
          <div>
            <label
              htmlFor="material-text"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Study material text
            </label>

            <textarea
              id="material-text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Paste your notes, textbook content, or study material here..."
              required
              minLength={20}
              maxLength={500000}
              rows={9}
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {text.length.toLocaleString()} / 500,000 characters
            </p>
          </div>
        )}


        {/* PDF MODE */}

        {type === "pdf" && (
          <div>
            <label
              htmlFor="material-file"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Select PDF file
            </label>

            <div className="rounded-xl border-2 border-dashed border-slate-300 p-5 text-center transition hover:border-violet-400">

              <Upload
                size={26}
                className="mx-auto text-violet-600"
              />

              <input
                id="material-file"
                type="file"
                accept=".pdf,application/pdf"
                onChange={(event) => {
                  setFile(event.target.files?.[0] || null);
                  setError("");
                }}
                className="mt-4 block w-full text-sm"
              />

              <p className="mt-3 text-xs text-slate-500">
                PDF only · Maximum 5 MB · 50 pages
              </p>

              {file && (
                <p className="mt-3 text-sm font-medium text-violet-700">
                  Selected: {file.name}
                </p>
              )}

            </div>
          </div>
        )}


        {/* ERROR */}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}


        {/* SUCCESS */}

        {success && (
          <div
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
          >
            {success}
          </div>
        )}


        {/* SUBMIT */}

        <button
          type="submit"
          disabled={loading || subjects.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#762B3D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#622132] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Saving material...
            </>
          ) : (
            <>
              <Upload size={18} />
              Save material
            </>
          )}
        </button>

      </form>

    </section>
  );
}
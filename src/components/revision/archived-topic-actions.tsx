"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArchiveRestore, LoaderCircle, Trash2 } from "lucide-react";

import {
  restoreArchivedTopic,
  permanentlyDeleteArchivedTopic,
} from "@/app/(workspace)/revision/archived/actions";

type Props = {
  revisionTopicId: string;
  subjectId: string;
  topicId: string;
};

export default function ArchivedTopicActions({
  revisionTopicId,
  subjectId,
  topicId,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function handleRestore() {
    setMessage("");

    startTransition(async () => {
      const result = await restoreArchivedTopic(
        revisionTopicId,
        subjectId,
        topicId
      );

      setMessage(result.message);

      if (result.success) {
        router.refresh();
      }
    });
  }

  function handlePermanentDelete() {
    const confirmed = window.confirm(
      "Permanently delete this archived revision topic and all its revision history? This action cannot be undone."
    );

    if (!confirmed) return;

    setMessage("");

    startTransition(async () => {
      const result = await permanentlyDeleteArchivedTopic(
        revisionTopicId,
        subjectId,
        topicId
      );

      setMessage(result.message);

      if (result.success) {
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-col gap-2 sm:items-end">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleRestore}
          disabled={isPending}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground transition hover:border-brand hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <ArchiveRestore size={16} />
          )}
          Restore
        </button>

        <button
          type="button"
          onClick={handlePermanentDelete}
          disabled={isPending}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Trash2 size={16} />
          Delete permanently
        </button>
      </div>

      {message && (
        <p role="status" aria-live="polite" className="text-xs text-text-secondary">
          {message}
        </p>
      )}
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BookmarkCheck, BookmarkPlus, LoaderCircle } from "lucide-react";

import {
  addTopicToRevision,
  removeTopicFromRevision,
} from "@/app/(workspace)/subjects/[subjectId]/topics/[topicId]/actions";

type Props = {
  subjectId: string;
  topicId: string;
  initiallyAdded: boolean;
};

export default function RevisionTopicButton({
  subjectId,
  topicId,
  initiallyAdded,
}: Props) {
  const [isAdded, setIsAdded] = useState(initiallyAdded);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick() {
    setMessage("");

    startTransition(async () => {
      const result = isAdded
        ? await removeTopicFromRevision(subjectId, topicId)
        : await addTopicToRevision(subjectId, topicId);

      if (!result.success) {
        setMessage(result.message);
        return;
      }

      setIsAdded(!isAdded);
      setMessage(result.message);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-pressed={isAdded}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-brand hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? (
          <LoaderCircle size={17} className="animate-spin" />
        ) : isAdded ? (
          <BookmarkCheck size={17} />
        ) : (
          <BookmarkPlus size={17} />
        )}

        {isPending
          ? "Please wait..."
          : isAdded
            ? "Added to Revision"
            : "Add to Revision"}
      </button>

      <p
        aria-live="polite"
        className="text-xs text-text-secondary"
      >
        {message}
      </p>
    </div>
  );
}

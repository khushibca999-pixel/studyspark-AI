
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { completeRevisionSession } from "@/app/(workspace)/revision/actions";

type Confidence = "again" | "hard" | "good" | "easy";

type RevisionReviewButtonProps = {
  revisionTopicId: string;
};

const confidenceOptions: {
  value: Confidence;
  label: string;
  description: string;
}[] = [
  {
    value: "again",
    label: "Again",
    description: "I couldn't remember",
  },
  {
    value: "hard",
    label: "Hard",
    description: "I struggled to remember",
  },
  {
    value: "good",
    label: "Good",
    description: "I remembered correctly",
  },
  {
    value: "easy",
    label: "Easy",
    description: "I remembered easily",
  },
];

export default function RevisionReviewButton({
  revisionTopicId,
}: RevisionReviewButtonProps) {
  const router = useRouter();

  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function handleReview(confidence: Confidence) {
    setMessage("");

    startTransition(async () => {
      const result = await completeRevisionSession(
        revisionTopicId,
        confidence
      );

      setMessage(result.message);

      if (result.success) {
        router.refresh();
      }
    });
  }

  return (
    <div className="mt-4 border-t border-border pt-4">
      <p className="mb-3 text-sm font-semibold text-foreground">
        How well did you remember this topic?
      </p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {confidenceOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            disabled={isPending}
            onClick={() => handleReview(option.value)}
            className="flex min-h-14 flex-col items-center justify-center rounded-xl border border-border bg-background px-2 py-2 text-center transition hover:border-brand hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="text-sm font-semibold text-foreground">
              {isPending ? (
                <LoaderCircle
                  size={16}
                  className="animate-spin"
                  aria-label="Saving review"
                />
              ) : (
                option.label
              )}
            </span>

            <span className="mt-1 text-xs text-text-secondary">
              {option.description}
            </span>
          </button>
        ))}
      </div>

      {message && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-sm text-text-secondary"
        >
          {message}
        </p>
      )}
    </div>
  );
}

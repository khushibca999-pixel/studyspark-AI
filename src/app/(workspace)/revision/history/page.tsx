import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, History, BookOpen } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

type RevisionSession = {
  id: string;
  revision_topic_id: string;
  reviewed_at: string;
  confidence: "again" | "hard" | "good" | "easy";
  interval_days: number;
};

type RevisionTopicRecord = {
  id: string;
  topic_id: string;
  subject_id: string;
};

const confidenceStyles = {
  again: "border-red-200 bg-red-50 text-red-700",
  hard: "border-amber-200 bg-amber-50 text-amber-700",
  good: "border-emerald-200 bg-emerald-50 text-emerald-700",
  easy: "border-blue-200 bg-blue-50 text-blue-700",
};

function formatReviewDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

export default async function RevisionHistoryPage() {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect("/auth/login");
  }

  const { data: sessionRows, error: sessionError } = await supabase
    .from("revision_sessions")
    .select("id, revision_topic_id, reviewed_at, confidence, interval_days")
    .eq("user_id", userId)
    .order("reviewed_at", { ascending: false })
    .limit(20);

  if (sessionError) {
    console.error("Revision history query failed:", sessionError.message);
    return <HistoryError />;
  }

  const sessions = (sessionRows ?? []) as RevisionSession[];

  const revisionTopicIds = [
    ...new Set(sessions.map((session) => session.revision_topic_id)),
  ];

  let revisionTopics: RevisionTopicRecord[] = [];

  if (revisionTopicIds.length > 0) {
    const { data, error } = await supabase
      .from("revision_topics")
      .select("id, topic_id, subject_id")
      .eq("user_id", userId)
      .in("id", revisionTopicIds);

    if (error) {
      console.error("Revision history topic lookup failed:", error.message);
      return <HistoryError />;
    }

    revisionTopics = data ?? [];
  }

  const revisionTopicMap = new Map(
    revisionTopics.map((item) => [item.id, item])
  );

  const topicIds = [
    ...new Set(revisionTopics.map((item) => item.topic_id)),
  ];

  const subjectIds = [
    ...new Set(revisionTopics.map((item) => item.subject_id)),
  ];

  let topics: { id: string; name: string }[] = [];
  let subjects: { id: string; name: string }[] = [];

  if (topicIds.length > 0) {
    const { data, error } = await supabase
      .from("topics")
      .select("id, name")
      .eq("user_id", userId)
      .in("id", topicIds);

    if (error) {
      console.error("Revision history topics query failed:", error.message);
      return <HistoryError />;
    }

    topics = data ?? [];
  }

  if (subjectIds.length > 0) {
    const { data, error } = await supabase
      .from("subjects")
      .select("id, name")
      .eq("user_id", userId)
      .in("id", subjectIds);

    if (error) {
      console.error("Revision history subjects query failed:", error.message);
      return <HistoryError />;
    }

    subjects = data ?? [];
  }

  const topicMap = new Map(topics.map((item) => [item.id, item]));
  const subjectMap = new Map(subjects.map((item) => [item.id, item]));

  const confidenceLabels = {
    again: "Again",
    hard: "Hard",
    good: "Good",
    easy: "Easy",
  };

  return (
    <main className="min-h-screen bg-background px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
      <div className="mx-auto max-w-5xl space-y-7">
        {/* Header */}
        <header>
          <Link
            href="/revision"
            className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-brand"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Revision
          </Link>

          <div className="mt-5 flex items-start gap-3">
            <div className="rounded-xl bg-brand-soft p-3 text-brand">
              <History size={22} aria-hidden="true" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Revision History
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
                Review your previous sessions and see how well you remembered
                each topic over time.
              </p>
            </div>
          </div>
        </header>

        {/* Summary */}
        <section className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-sm text-text-secondary">
            Recent sessions shown
          </p>

          <p className="mt-1 text-2xl font-bold text-foreground">
            {sessions.length}
          </p>

          <p className="mt-1 text-xs text-text-secondary">
            Showing your latest 20 revision sessions at most.
          </p>
        </section>

        {/* History */}
        {sessions.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-border-strong bg-surface px-5 py-12 text-center">
            <History
              size={30}
              className="mx-auto text-brand"
              aria-hidden="true"
            />

            <h2 className="mt-4 text-lg font-bold text-foreground">
              No revision history yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-secondary">
              Once you complete a revision session and record how well you
              remembered a topic, your history will appear here.
            </p>

            <Link
              href="/revision"
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Go to Revision
            </Link>
          </section>
        ) : (
          <section aria-label="Previous revision sessions">
            <div className="space-y-3">
              {sessions.map((session) => {
                const revisionTopic = revisionTopicMap.get(
                  session.revision_topic_id
                );

                const topic = revisionTopic
                  ? topicMap.get(revisionTopic.topic_id)
                  : undefined;

                const subject = revisionTopic
                  ? subjectMap.get(revisionTopic.subject_id)
                  : undefined;

                if (!topic || !subject) return null;

                return (
                  <article
                    key={session.id}
                    className="rounded-2xl border border-border bg-surface p-4 sm:p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-text-secondary">
                          {subject.name}
                        </p>

                        <h2 className="mt-1 break-words text-base font-bold text-foreground">
                          {topic.name}
                        </h2>

                        <p className="mt-2 text-xs text-text-secondary">
                          {formatReviewDate(session.reviewed_at)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                            confidenceStyles[session.confidence]
                          }`}
                        >
                          {confidenceLabels[session.confidence]}
                        </span>

                        <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-text-secondary">
                          {session.interval_days}{" "}
                          {session.interval_days === 1 ? "day" : "days"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-xs text-text-secondary">
                      <BookOpen size={15} aria-hidden="true" />
                      Next review interval: {session.interval_days}{" "}
                      {session.interval_days === 1 ? "day" : "days"}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function HistoryError() {
  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-10">
      <div
        role="alert"
        className="mx-auto max-w-4xl rounded-xl border border-danger/20 bg-danger-soft p-5 text-sm text-danger"
      >
        Unable to load revision history. Please refresh the page.
      </div>
    </main>
  );
}
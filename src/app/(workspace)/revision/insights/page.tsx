
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  CircleAlert,
  TrendingUp,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

type RevisionTopic = {
  id: string;
  topic_id: string;
  subject_id: string;
  review_count: number;
  latest_confidence: string | null;
};

type RevisionSession = {
  id: string;
  revision_topic_id: string;
  confidence: string;
  interval_days: number;
  reviewed_at: string;
};

type TopicDetails = {
  id: string;
  name: string;
};

type SubjectDetails = {
  id: string;
  name: string;
};

const confidenceLabels: Record<string, string> = {
  again: "Again",
  hard: "Hard",
  good: "Good",
  easy: "Easy",
};

/*
function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}
*/

function formatDateTime(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

function RevisionError() {
  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-10">
      <div
        role="alert"
        className="mx-auto max-w-5xl rounded-xl border border-danger/20 bg-danger-soft p-5 text-sm text-danger"
      >
        Unable to load revision insights. Please refresh the page.
      </div>
    </main>
  );
}

export default async function RevisionInsightsPage() {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect("/auth/login");
  }

  // Get the user's active revision topics.
  const { data: revisionRows, error: revisionError } = await supabase
    .from("revision_topics")
    .select(
      "id, topic_id, subject_id, review_count, latest_confidence"
    )
    .eq("user_id", userId)
    .eq("is_active", true);

  if (revisionError) {
    console.error("Revision insights topics query failed:", revisionError.message);
    return <RevisionError />;
  }

  const revisionTopics = (revisionRows ?? []) as RevisionTopic[];

  const revisionIds = revisionTopics.map((item) => item.id);
  const topicIds = [...new Set(revisionTopics.map((item) => item.topic_id))];
  const subjectIds = [...new Set(revisionTopics.map((item) => item.subject_id))];

  // Get review sessions for the active revision topics.
  let sessions: RevisionSession[] = [];

  if (revisionIds.length > 0) {
    const { data, error } = await supabase
      .from("revision_sessions")
      .select("id, revision_topic_id, confidence, interval_days, reviewed_at")
      .eq("user_id", userId)
      .in("revision_topic_id", revisionIds)
      .order("reviewed_at", { ascending: false })
      .limit(1000);

    if (error) {
      console.error("Revision sessions query failed:", error.message);
      return <RevisionError />;
    }

    sessions = (data ?? []) as RevisionSession[];
  }

  // Fetch topic and subject names.
  let topics: TopicDetails[] = [];
  let subjects: SubjectDetails[] = [];

  if (topicIds.length > 0) {
    const { data, error } = await supabase
      .from("topics")
      .select("id, name")
      .eq("user_id", userId)
      .in("id", topicIds);

    if (error) {
      console.error("Insights topic details query failed:", error.message);
      return <RevisionError />;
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
      console.error("Insights subject details query failed:", error.message);
      return <RevisionError />;
    }

    subjects = data ?? [];
  }

  const topicMap = new Map(topics.map((item) => [item.id, item]));
  const subjectMap = new Map(subjects.map((item) => [item.id, item]));

  // Count the confidence ratings from actual review sessions.
  const confidenceCounts = {
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  };

  sessions.forEach((session) => {
    if (session.confidence in confidenceCounts) {
      confidenceCounts[session.confidence as keyof typeof confidenceCounts]++;
    }
  });

  const totalReviews = sessions.length;

  // Group sessions by revision topic.
  const sessionsByTopic = new Map<string, RevisionSession[]>();

  sessions.forEach((session) => {
    const existing = sessionsByTopic.get(session.revision_topic_id) ?? [];
    existing.push(session);
    sessionsByTopic.set(session.revision_topic_id, existing);
  });

  // Identify topics needing attention using the last three reviews.
  const topicPerformance = revisionTopics
    .map((revisionTopic) => {
      const topic = topicMap.get(revisionTopic.topic_id);
      const subject = subjectMap.get(revisionTopic.subject_id);
      const topicSessions = sessionsByTopic.get(revisionTopic.id) ?? [];

      const recentSessions = topicSessions.slice(0, 3);

      const difficultReviews = recentSessions.filter(
        (session) =>
          session.confidence === "again" || session.confidence === "hard"
      ).length;

      const needsAttention =
        recentSessions.length === 3 && difficultReviews >= 2;

      return {
        ...revisionTopic,
        topicName: topic?.name ?? "Unknown topic",
        subjectName: subject?.name ?? "Unknown subject",
        recentSessions,
        needsAttention,
      };
    })
    .sort((a, b) => {
      if (a.needsAttention !== b.needsAttention) {
        return a.needsAttention ? -1 : 1;
      }

      return b.review_count - a.review_count;
    });

  const attentionTopics = topicPerformance.filter(
    (item) => item.needsAttention
  );

  const reviewedTopics = topicPerformance.filter(
    (item) => item.review_count > 0
  ).length;

  const ratingItems = [
    { key: "again", label: "Again", color: "bg-rose-500" },
    { key: "hard", label: "Hard", color: "bg-amber-500" },
    { key: "good", label: "Good", color: "bg-emerald-500" },
    { key: "easy", label: "Easy", color: "bg-sky-500" },
  ] as const;

  return (
    <main className="min-h-screen bg-background px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
      <div className="mx-auto max-w-5xl space-y-7">
        <header>
          <Link
            href="/revision"
            className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary transition hover:text-brand"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Revision
          </Link>

          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-brand">
            Your learning workspace
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Revision Insights
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            Understand your revision activity and see which topics may need
            another look.
          </p>
        </header>

        {/* Summary */}
        <section
          aria-label="Revision statistics"
          className="grid gap-4 sm:grid-cols-3"
        >
          <SummaryCard
            icon={<BarChart3 size={20} />}
            label="Total reviews"
            value={totalReviews}
            description="Recorded review sessions"
          />

          <SummaryCard
            icon={<BookOpen size={20} />}
            label="Topics reviewed"
            value={reviewedTopics}
            description={`Out of ${revisionTopics.length} active topics`}
          />

          <SummaryCard
            icon={<CircleAlert size={20} />}
            label="Needs attention"
            value={attentionTopics.length}
            description="Based on the last three reviews"
          />
        </section>

        {/* Confidence breakdown */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Confidence breakdown
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              How you rated your understanding during revision sessions.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            {totalReviews === 0 ? (
              <EmptyMessage message="Your confidence breakdown will appear after you complete revision sessions." />
            ) : (
              <div className="space-y-5">
                <div className="flex h-3 overflow-hidden rounded-full bg-muted">
                  {ratingItems.map((item) => {
                    const count = confidenceCounts[item.key];
                    const percentage = (count / totalReviews) * 100;

                    return (
                      <div
                        key={item.key}
                        className={`${item.color} h-full`}
                        style={{ width: `${percentage}%` }}
                        title={`${item.label}: ${count}`}
                      />
                    );
                  })}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {ratingItems.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-3 w-3 rounded-full ${item.color}`}
                        />
                        <span className="text-sm text-text-secondary">
                          {item.label}
                        </span>
                      </div>

                      <span className="text-sm font-bold tabular-nums text-foreground">
                        {confidenceCounts[item.key]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Topics needing attention */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Topics needing attention
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Topics with at least two Again or Hard ratings in their last
              three reviews.
            </p>
          </div>

          {attentionTopics.length > 0 ? (
            <div className="space-y-3">
              {attentionTopics.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-amber-500/30 bg-surface p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs text-text-secondary">
                        {item.subjectName}
                      </p>
                      <h3 className="mt-1 font-bold text-foreground">
                        {item.topicName}
                      </h3>
                      <p className="mt-1 text-xs text-text-secondary">
                        {item.recentSessions.filter(
                          (session) =>
                            session.confidence === "again" ||
                            session.confidence === "hard"
                        ).length}{" "}
                        difficult ratings in the last three reviews
                      </p>
                    </div>

                    <Link
                      href={`/subjects/${item.subject_id}/topics/${item.topic_id}`}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold text-foreground transition hover:bg-brand-soft"
                    >
                      Open topic
                      <TrendingUp size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-surface p-5">
              <p className="text-sm font-semibold text-foreground">
                No topics currently flagged.
              </p>
              <p className="mt-1 text-sm text-text-secondary">
                A topic will appear here when its last three reviews contain
                at least two Again or Hard ratings. Topics with fewer than
                three reviews are not classified.
              </p>
            </div>
          )}
        </section>

        {/* Topic performance */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Topic performance
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Review activity for each topic in your active revision list.
            </p>
          </div>

          {topicPerformance.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-border bg-surface">
              <ul className="divide-y divide-border">
                {topicPerformance.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-text-secondary">
                        {item.subjectName}
                      </p>
                      <p className="mt-1 break-words text-sm font-semibold text-foreground">
                        {item.topicName}
                      </p>
                      <p className="mt-1 text-xs text-text-secondary">
                        {item.review_count}{" "}
                        {item.review_count === 1 ? "review" : "reviews"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {item.latest_confidence ? (
                        <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                          Latest:{" "}
                          {confidenceLabels[item.latest_confidence] ??
                            item.latest_confidence}
                        </span>
                      ) : (
                        <span className="text-xs text-text-secondary">
                          Not reviewed yet
                        </span>
                      )}

                      <Link
                        href={`/subjects/${item.subject_id}/topics/${item.topic_id}`}
                        className="text-sm font-semibold text-brand hover:underline"
                      >
                        Open
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <EmptyMessage message="Add topics to your Revision list to see their performance here." />
          )}
        </section>

        {/* Recent activity */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Recent review activity
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Your latest recorded revision sessions.
            </p>
          </div>

          {sessions.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-border bg-surface">
              <ul className="divide-y divide-border">
                {sessions.slice(0, 10).map((session) => {
                  const revisionTopic = revisionTopics.find(
                    (item) => item.id === session.revision_topic_id
                  );

                  if (!revisionTopic) return null;

                  const topic = topicMap.get(revisionTopic.topic_id);
                  const subject = subjectMap.get(revisionTopic.subject_id);

                  return (
                    <li
                      key={session.id}
                      className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {topic?.name ?? "Unknown topic"}
                        </p>
                        <p className="mt-1 text-xs text-text-secondary">
                          {subject?.name ?? "Unknown subject"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className="rounded-full bg-brand-soft px-3 py-1 font-semibold text-brand">
                          {confidenceLabels[session.confidence] ??
                            session.confidence}
                        </span>

                        <span className="text-text-secondary">
                          {session.interval_days} day interval
                        </span>

                        <span className="text-text-secondary">
                          {formatDateTime(session.reviewed_at)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <EmptyMessage message="Your recent revision activity will appear here after your first review." />
          )}
        </section>

        <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
          <CalendarDays
            size={19}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-brand"
          />
          <p className="text-sm leading-6 text-text-secondary">
            These insights are based on your recorded revision sessions.
            They describe your review activity, not a guaranteed measure of
            how much you have learned.
          </p>
        </div>

        <Link
          href="/revision"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Return to Revision
        </Link>
      </div>
    </main>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  description,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-brand-soft p-2.5 text-brand">
          {icon}
        </div>
        <div>
          <p className="text-sm text-text-secondary">{label}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-text-secondary">{description}</p>
    </div>
  );
}

function EmptyMessage({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border-strong bg-surface px-5 py-8 text-center">
      <ChartNoAxesColumn
        size={25}
        aria-hidden="true"
        className="mx-auto text-brand"
      />
      <p className="mt-3 text-sm text-text-secondary">{message}</p>
    </div>
  );
}

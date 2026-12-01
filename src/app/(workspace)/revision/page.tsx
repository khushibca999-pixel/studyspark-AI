
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  NotebookPen,
  History,
  Archive,
  ChartNoAxesColumn,
} from "lucide-react";

import RevisionReviewButton from "@/components/revision/revision-review-button";
import RevisionTopicButton from "@/components/revision/revision-topic-button";
import { createClient } from "@/lib/supabase/server";

type RevisionTopic = {
  id: string;
  topic_id: string;
  subject_id: string;
  next_review_date: string;
  last_reviewed_at: string | null;
  latest_confidence: string | null;
  review_count: number;
};

function getTodayDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export default async function RevisionPage() {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect("/auth/login");
  }

  const { data: revisionRows, error: revisionError } = await supabase
    .from("revision_topics")
    .select(
      "id, topic_id, subject_id, next_review_date, last_reviewed_at, latest_confidence, review_count"
    )
    .eq("user_id", userId)
    .eq("is_active", true)
    .order("next_review_date", { ascending: true });

  if (revisionError) {
    console.error("Revision topics query failed:", revisionError.message);
    return <RevisionError />;
  }

  const revisionTopics = (revisionRows ?? []) as RevisionTopic[];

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
      console.error("Revision topic details query failed:", error.message);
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
      console.error("Revision subject details query failed:", error.message);
      return <RevisionError />;
    }

    subjects = data ?? [];
  }

  const topicMap = new Map(topics.map((item) => [item.id, item]));
  const subjectMap = new Map(subjects.map((item) => [item.id, item]));

  const today = getTodayDate();

  const dueTopics = revisionTopics.filter(
    (item) => item.next_review_date <= today
  );

  const upcomingTopics = revisionTopics.filter(
    (item) => item.next_review_date > today
  );

  return (
    <main className="min-h-screen bg-background px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
      <div className="mx-auto max-w-5xl space-y-7">
        {/* Page header */}
        <header>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            Your learning workspace
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Revision
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            Keep track of the topics you want to revisit and build a consistent
            revision habit.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/revision/history"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition hover:border-brand hover:bg-brand-soft"
            >
              <History size={16} aria-hidden="true" />
              Revision History
              <ArrowRight size={15} aria-hidden="true" />
            </Link>

            <Link
              href="/revision/archived"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition hover:border-brand hover:bg-brand-soft"
            >
              <Archive size={16} aria-hidden="true" />
              Archived Topics
              <ArrowRight size={15} aria-hidden="true" />
            </Link>

            <Link
              href="/revision/insights"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition hover:border-brand hover:bg-brand-soft"
            >
              <ChartNoAxesColumn size={16} aria-hidden="true" />
              Revision Insights
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            
          </div>

        </header>

        {/* Revision summary */}
        <section
          aria-label="Revision summary"
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-brand-soft p-2.5 text-brand">
                <CalendarClock size={20} aria-hidden="true" />
              </div>

              <div>
                <p className="text-sm text-text-secondary">
                  Due for revision
                </p>

                <p className="text-2xl font-bold text-foreground">
                  {dueTopics.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-brand-soft p-2.5 text-brand">
                <BookOpen size={20} aria-hidden="true" />
              </div>

              <div>
                <p className="text-sm text-text-secondary">
                  Upcoming revision
                </p>

                <p className="text-2xl font-bold text-foreground">
                  {upcomingTopics.length}
                </p>
              </div>
            </div>
          </div>
        </section>

        {revisionTopics.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-border-strong bg-surface px-5 py-12 text-center">
            <BookOpen
              size={30}
              aria-hidden="true"
              className="mx-auto text-brand"
            />

            <h2 className="mt-4 text-lg font-bold text-foreground">
              Your revision list is empty
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-secondary">
              Open a topic from your Subjects and add it to Revision. Your
              selected topics will appear here.
            </p>

            <Link
              href="/subjects"
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline-rose"
            >
              Explore subjects
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>
        ) : (
          <>
            {/* Due topics */}
            <section
              aria-labelledby="due-topics-heading"
              className="space-y-4"
            >
              <div>
                <h2
                  id="due-topics-heading"
                  className="text-lg font-bold text-foreground"
                >
                  Due for revision
                </h2>

                <p className="mt-1 text-sm text-text-secondary">
                  Topics that are ready for another review.
                </p>
              </div>

              {dueTopics.length > 0 ? (
                <div className="space-y-3">
                  {dueTopics.map((item) => {
                    const topic = topicMap.get(item.topic_id);
                    const subject = subjectMap.get(item.subject_id);

                    if (!topic || !subject) return null;

                    const isOverdue = item.next_review_date < today;

                    return (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-border bg-surface p-5"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-text-secondary">
                              {subject.name}
                            </p>

                            <h3 className="mt-1 break-words text-base font-bold text-foreground">
                              {topic.name}
                            </h3>

                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
                              <span>
                                {isOverdue
                                  ? `Overdue since ${formatDate(item.next_review_date)}`
                                  : "Due today"}
                              </span>

                              <span>
                                {item.review_count}{" "}
                                {item.review_count === 1
                                  ? "review"
                                  : "reviews"}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/subjects/${item.subject_id}/topics/${item.topic_id}`}
                              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold text-foreground hover:bg-brand-soft focus-visible:outline-rose"
                            >
                              Open topic
                              <ArrowRight size={15} aria-hidden="true" />
                            </Link>

                            <RevisionTopicButton
                              subjectId={item.subject_id}
                              topicId={item.topic_id}
                              initiallyAdded={true}
                            />
                          </div>
                        </div>

                        {/* Review confidence controls */}
                        <RevisionReviewButton
                          revisionTopicId={item.id}
                        />
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-border bg-surface px-5 py-7 text-center">
                  <p className="text-sm font-medium text-foreground">
                    Nothing is due today.
                  </p>

                  <p className="mt-1 text-sm text-text-secondary">
                    Your upcoming topics are listed below.
                  </p>
                </div>
              )}
            </section>

            {/* Upcoming topics */}
            <section
              aria-labelledby="upcoming-topics-heading"
              className="space-y-4"
            >
              <div>
                <h2
                  id="upcoming-topics-heading"
                  className="text-lg font-bold text-foreground"
                >
                  Upcoming
                </h2>

                <p className="mt-1 text-sm text-text-secondary">
                  Topics scheduled for a future date.
                </p>
              </div>

              {upcomingTopics.length > 0 ? (
                <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                  <ul className="divide-y divide-border">
                    {upcomingTopics.map((item) => {
                      const topic = topicMap.get(item.topic_id);
                      const subject = subjectMap.get(item.subject_id);

                      if (!topic || !subject) return null;

                      return (
                        <li
                          key={item.id}
                          className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                        >
                          <div className="min-w-0">
                            <p className="text-xs text-text-secondary">
                              {subject.name}
                            </p>

                            <Link
                              href={`/subjects/${item.subject_id}/topics/${item.topic_id}`}
                              className="mt-1 inline-block break-words text-sm font-semibold text-foreground hover:text-brand focus-visible:outline-rose"
                            >
                              {topic.name}
                            </Link>
                          </div>

                          <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <span className="text-xs font-medium text-text-secondary">
                              {formatDate(item.next_review_date)}
                            </span>

                            <RevisionTopicButton
                              subjectId={item.subject_id}
                              topicId={item.topic_id}
                              initiallyAdded={true}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <p className="rounded-xl border border-border bg-surface px-5 py-6 text-center text-sm text-text-secondary">
                  No upcoming topics. Add more topics to your revision list
                  whenever you need them.
                </p>
              )}
            </section>
          </>
        )}

        <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
          <NotebookPen
            size={19}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-brand"
          />

          <p className="text-sm leading-6 text-text-secondary">
            Your revision schedule will become more useful as you complete
            review sessions and record your confidence for each topic.
          </p>
        </div>
      </div>
    </main>
  );
}

function RevisionError() {
  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-10">
      <div
        role="alert"
        className="mx-auto max-w-4xl rounded-xl border border-danger/20 bg-danger-soft p-5 text-sm text-danger"
      >
        Unable to load your revision list. Please refresh the page.
      </div>
    </main>
  );
}

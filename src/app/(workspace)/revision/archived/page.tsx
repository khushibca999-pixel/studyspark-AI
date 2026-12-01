import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Archive, BookOpen } from "lucide-react";

import ArchivedTopicActions from "@/components/revision/archived-topic-actions";
import { createClient } from "@/lib/supabase/server";

type ArchivedRevisionTopic = {
  id: string;
  topic_id: string;
  subject_id: string;
  added_at: string;
  review_count: number;
  last_reviewed_at: string | null;
};

function formatDate(date: string | null | undefined) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(parsedDate);
}

export default async function ArchivedRevisionPage() {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect("/auth/login");
  }

  const { data: archivedRows, error: archivedError } = await supabase
    .from("revision_topics")
    .select("id, topic_id, subject_id, added_at, review_count, last_reviewed_at")
    .eq("user_id", userId)
    .eq("is_active", false)
    .order("added_at", { ascending: false });

  if (archivedError) {
    console.error("Archived revision query failed:", archivedError.message);
    return <ArchivedError />;
  }

  const archivedTopics = (archivedRows ?? []) as ArchivedRevisionTopic[];

  const topicIds = [...new Set(archivedTopics.map((item) => item.topic_id))];
  const subjectIds = [...new Set(archivedTopics.map((item) => item.subject_id))];

  let topics: { id: string; name: string }[] = [];
  let subjects: { id: string; name: string }[] = [];

  if (topicIds.length > 0) {
    const { data, error } = await supabase
      .from("topics")
      .select("id, name")
      .eq("user_id", userId)
      .in("id", topicIds);

    if (error) {
      console.error("Archived topic details failed:", error.message);
      return <ArchivedError />;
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
      console.error("Archived subject details failed:", error.message);
      return <ArchivedError />;
    }

    subjects = data ?? [];
  }

  const topicMap = new Map(topics.map((item) => [item.id, item]));
  const subjectMap = new Map(subjects.map((item) => [item.id, item]));

  return (
    <main className="min-h-screen bg-background px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
      <div className="mx-auto max-w-5xl space-y-7">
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
              <Archive size={22} aria-hidden="true" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Archived Topics
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
                Topics removed from your active revision list. Their review
                history remains saved unless you permanently delete them.
              </p>
            </div>
          </div>
        </header>

        <section className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-sm text-text-secondary">Archived topics</p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {archivedTopics.length}
          </p>
        </section>

        {archivedTopics.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-border-strong bg-surface px-5 py-12 text-center">
            <Archive size={30} className="mx-auto text-brand" aria-hidden="true" />

            <h2 className="mt-4 text-lg font-bold text-foreground">
              No archived topics
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-secondary">
              When you remove topics from Revision, they will appear here.
              You can restore them later or permanently delete them.
            </p>

            <Link
              href="/revision"
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Go to Revision
            </Link>
          </section>
        ) : (
          <section className="space-y-3" aria-label="Archived topics">
            {archivedTopics.map((item) => {
              const topic = topicMap.get(item.topic_id);
              const subject = subjectMap.get(item.subject_id);

              if (!topic || !subject) return null;

              return (
                <article
                  key={item.id}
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

                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-text-secondary">
                        <span>
                          {item.review_count}{" "}
                          {item.review_count === 1 ? "review" : "reviews"}
                        </span>

                        <span>
                          Added {formatDate(item.added_at)}
                        </span>

                        {item.last_reviewed_at && (
                          <span>
                            Last reviewed{" "}
                            {formatDate(item.last_reviewed_at)}
                          </span>
                        )}
                      </div>
                    </div>

                    <ArchivedTopicActions
                      revisionTopicId={item.id}
                      subjectId={item.subject_id}
                      topicId={item.topic_id}
                    />
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-xs text-text-secondary">
                    <BookOpen size={15} aria-hidden="true" />
                    Review history is preserved while this topic is archived.
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}

function ArchivedError() {
  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-10">
      <div
        role="alert"
        className="mx-auto max-w-4xl rounded-xl border border-danger/20 bg-danger-soft p-5 text-sm text-danger"
      >
        Unable to load archived topics. Please refresh the page.
      </div>
    </main>
  );
}
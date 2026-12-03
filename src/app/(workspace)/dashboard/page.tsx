
import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import {
  ArrowRight,
  BookOpen,
  BookOpenText,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  FileText,
  GraduationCap,
  NotebookPen,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

type RevisionTopic = {
  id: string;
  topic_id: string;
  subject_id: string;
  review_count: number;
  latest_confidence: string | null;
  next_review_date: string | null;
};

type RevisionSession = {
  id: string;
  revision_topic_id: string;
  confidence: string;
  reviewed_at: string;
};

type Subject = {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
};

type Topic = {
  id: string;
  subject_id: string;
};

const confidenceColors = {
  again: "#E66B83",
  hard: "#F2A33A",
  good: "#55A98A",
  easy: "#B43AC5",
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function Panel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-[22px] border border-[#F1DDE3] bg-[#FFFCFC] p-5 shadow-[0_5px_20px_rgba(118,13,44,0.055)] sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

function SectionHeading({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-base font-bold tracking-tight text-[#32141F] sm:text-lg">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-xs leading-5 text-[#806D75]">
            {description}
          </p>
        )}
      </div>

      {href && linkLabel && (
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#A10F3D] transition hover:text-[#760D2C]"
        >
          {linkLabel}
          <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}

/* LEARNING OVERVIEW DONUT */

function LearningDonut({
  subjects,
  topics,
  materials,
  notes,
}: {
  subjects: number;
  topics: number;
  materials: number;
  notes: number;
}) {
  const values = [
    { label: "Subjects", value: subjects, color: "#A10F3D" },
    { label: "Topics", value: topics, color: "#F16B9A" },
    { label: "Materials", value: materials, color: "#F59B35" },
    { label: "Notes", value: notes, color: "#B43AC5" },
  ];

  const total = subjects + topics + materials + notes;
  const radius = 48;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-around sm:gap-4">
      <div className="relative h-40 w-40 shrink-0 sm:h-44 sm:w-44">
        <svg viewBox="0 0 120 120" className="-rotate-90">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#F6E9ED"
            strokeWidth="14"
          />

          {total > 0 &&
            values.map((item) => {
              const length = (item.value / total) * circumference;
              const currentOffset = offset;
              offset += length;

              return (
                <circle
                  key={item.label}
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={item.color}
                  strokeWidth="14"
                  strokeLinecap="butt"
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={-currentOffset}
                />
              );
            })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold tracking-tight text-[#32141F]">
            {total}
          </span>
          <span className="mt-0.5 text-[10px] font-medium text-[#806D75]">
            Total Items
          </span>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-1 sm:gap-y-3">
        {values.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between gap-2"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <p className="truncate text-xs font-medium text-[#59434C] sm:text-sm">
                {item.label}
              </p>
            </div>

            <span className="text-sm font-bold text-[#32141F]">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* WEEKLY REVISION ACTIVITY */

function RevisionBars({
  sessions,
}: {
  sessions: RevisionSession[];
}) {
  const today = new Date();

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));

    return date;
  });

  const dailyCounts = days.map((date) => {
    const count = sessions.filter((session) => {
      const reviewed = new Date(session.reviewed_at);

      return (
        reviewed.getFullYear() === date.getFullYear() &&
        reviewed.getMonth() === date.getMonth() &&
        reviewed.getDate() === date.getDate()
      );
    }).length;

    return {
      label: new Intl.DateTimeFormat("en-IN", {
        weekday: "short",
      }).format(date),
      count,
    };
  });

  const maximum = Math.max(1, ...dailyCounts.map((day) => day.count));

  return (
    <div>
      <div className="flex h-36 items-end justify-between gap-2 sm:gap-3">
        {dailyCounts.map((day, index) => (
          <div
            key={`${day.label}-${index}`}
            className="flex min-w-0 flex-1 flex-col items-center gap-2"
          >
            <span className="text-[10px] font-semibold text-[#806D75]">
              {day.count}
            </span>

            <div className="flex h-24 w-full items-end justify-center rounded-t-lg bg-[#FCEEF2]">
              <div
                className="w-full max-w-8 rounded-t-md bg-gradient-to-t from-[#8D1039] to-[#C51C55] transition-all"
                style={{
                  height: `${
                    day.count > 0
                      ? Math.max(8, (day.count / maximum) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>

            <span className="text-[10px] font-medium text-[#806D75]">
              {day.label}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[10px] leading-5 text-[#9A858E]">
        Completed revision sessions during the last seven days.
      </p>
    </div>
  );
}

/* MAIN DASHBOARD */

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect("/auth/login");
  }

  const [
    profileResult,
    subjectsResult,
    topicsResult,
    materialsResult,
    notesResult,
    revisionResult,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name")
      .eq("id", userId)
      .maybeSingle(),

    supabase
      .from("subjects")
      .select("id, name, description, color")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),

    supabase
      .from("topics")
      .select("id, subject_id")
      .eq("user_id", userId),

    supabase
      .from("materials")
      .select("id")
      .eq("user_id", userId),

    supabase
      .from("notes")
      .select("id")
      .eq("user_id", userId),

    supabase
      .from("revision_topics")
      .select(
        "id, topic_id, subject_id, review_count, latest_confidence, next_review_date",
      )
      .eq("user_id", userId)
      .eq("is_active", true),
  ]);

  const queryError =
    profileResult.error ||
    subjectsResult.error ||
    topicsResult.error ||
    materialsResult.error ||
    notesResult.error ||
    revisionResult.error;

  if (queryError) {
    console.error("Dashboard query failed:", queryError.message);

    return (
      <main className="min-h-screen bg-[#FFF0F3] p-6">
        <div
          role="alert"
          className="mx-auto max-w-3xl rounded-2xl border border-[#F1DDE3] bg-white p-6 shadow-sm"
        >
          <h1 className="font-bold text-[#32141F]">
            Unable to load your dashboard
          </h1>
          <p className="mt-2 text-sm text-[#806D75]">
            Please refresh the page and try again.
          </p>
        </div>
      </main>
    );
  }

  const profile = profileResult.data;
  const subjects = (subjectsResult.data ?? []) as Subject[];
  const topics = (topicsResult.data ?? []) as Topic[];
  const materials = materialsResult.data ?? [];
  const notes = notesResult.data ?? [];
  const revisionTopics = (revisionResult.data ?? []) as RevisionTopic[];

  const displayName = profile?.display_name || "Student";

  const revisionIds = revisionTopics.map((item) => item.id);

  let sessions: RevisionSession[] = [];

  if (revisionIds.length > 0) {
    const { data, error } = await supabase
      .from("revision_sessions")
      .select("id, revision_topic_id, confidence, reviewed_at")
      .eq("user_id", userId)
      .in("revision_topic_id", revisionIds)
      .order("reviewed_at", { ascending: false })
      .limit(1000);

    if (error) {
      console.error("Dashboard revision query failed:", error.message);

      return (
        <main className="min-h-screen bg-[#FFF0F3] p-6">
          <div
            role="alert"
            className="mx-auto max-w-3xl rounded-2xl border border-[#F1DDE3] bg-white p-6"
          >
            Unable to load revision performance. Please refresh the page.
          </div>
        </main>
      );
    }

    sessions = (data ?? []) as RevisionSession[];
  }

  const topicIds = [...new Set(revisionTopics.map((item) => item.topic_id))];

  let revisionTopicNames: { id: string; name: string }[] = [];

  if (topicIds.length > 0) {
    const { data, error } = await supabase
      .from("topics")
      .select("id, name")
      .eq("user_id", userId)
      .in("id", topicIds);

    if (error) {
      console.error("Dashboard topic query failed:", error.message);
    } else {
      revisionTopicNames = data ?? [];
    }
  }

  const topicNameMap = new Map(
    revisionTopicNames.map((topic) => [topic.id, topic.name]),
  );

  const sessionsByTopic = new Map<string, RevisionSession[]>();

  sessions.forEach((session) => {
    const existing =
      sessionsByTopic.get(session.revision_topic_id) ?? [];

    existing.push(session);
    sessionsByTopic.set(session.revision_topic_id, existing);
  });

  const attentionTopics = revisionTopics
    .map((item) => {
      const recentSessions = (
        sessionsByTopic.get(item.id) ?? []
      ).slice(0, 3);

      const difficultReviews = recentSessions.filter(
        (session) =>
          session.confidence === "again" ||
          session.confidence === "hard",
      ).length;

      return {
        ...item,
        name: topicNameMap.get(item.topic_id) ?? "Unknown topic",
        needsAttention:
          recentSessions.length === 3 && difficultReviews >= 2,
      };
    })
    .filter((item) => item.needsAttention);

  const confidenceCounts = {
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  };

  sessions.forEach((session) => {
    if (session.confidence in confidenceCounts) {
      confidenceCounts[
        session.confidence as keyof typeof confidenceCounts
      ]++;
    }
  });

  const totalReviews = sessions.length;

  const reviewedTopics = revisionTopics.filter(
    (item) => item.review_count > 0,
  ).length;

  const today = new Date();

  const todayKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(today);

  const dueToday = revisionTopics.filter(
    (item) =>
      item.next_review_date &&
      item.next_review_date.slice(0, 10) <= todayKey,
  ).length;

  const todayFormatted = formatDate(today);

  const subjectTopicCount = (subjectId: string) =>
    topics.filter((topic) => topic.subject_id === subjectId).length;

  const confidenceItems = [
    { key: "again", label: "Again", color: confidenceColors.again },
    { key: "hard", label: "Hard", color: confidenceColors.hard },
    { key: "good", label: "Good", color: confidenceColors.good },
    { key: "easy", label: "Easy", color: confidenceColors.easy },
  ] as const;

  return (
    <main className="min-h-screen bg-[#FFF0F3] text-[#32141F]">
      <div className="mx-auto max-w-[1600px] space-y-5 px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-6">

        {/* WELCOME BANNER */}

        <section className="relative isolate flex min-h-[175px] items-center overflow-hidden rounded-[24px] border border-[#F3C4D1] bg-gradient-to-r from-[#F9C5D4] via-[#FADCE3] to-[#F7C8D7] px-6 py-8 shadow-[0_5px_18px_rgba(161,15,61,0.05)] sm:px-9 lg:min-h-[185px]">
          <div className="pointer-events-none absolute -left-8 top-8 h-24 w-24 rounded-full bg-white/20 blur-sm" />
          <div className="pointer-events-none absolute right-[36%] top-5 h-12 w-12 rounded-full bg-[#EF9DB5]/30" />
          <div className="pointer-events-none absolute right-[31%] bottom-5 h-5 w-5 rounded-full bg-white/30" />

          <div className="relative z-10 max-w-2xl">
            <p className="mb-2 text-xs font-semibold text-[#8B354B]">
              {todayFormatted}
            </p>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#481323] sm:text-4xl">
              Good Morning, {displayName}! 👋
            </h1>

            <p className="mt-3 text-base font-medium text-[#762B3D] sm:text-lg">
              Let’s make today productive and achieve your goals.
            </p>
          </div>

          <div className="absolute right-[25%] top-1/2 z-10 hidden -translate-y-1/2 text-right xl:block">
            <p className="text-lg font-semibold italic leading-7 text-[#762B3D]">
              “Small steps
              <br />
              make big progress.”
            </p>
            <div className="ml-auto mt-3 h-0.5 w-12 bg-[#762B3D]" />
          </div>

          {/* Decorative graduation and book illustration */}

          <div className="pointer-events-none absolute bottom-0 right-2 hidden h-full w-[27%] items-end justify-center lg:flex">
            <div className="relative mb-5 flex h-32 w-44 items-end justify-center">
              <div className="absolute bottom-0 h-5 w-36 -rotate-2 rounded-md border border-[#E9A3B5] bg-[#F5A9BC] shadow-md" />
              <div className="absolute bottom-5 h-6 w-40 rotate-2 rounded-md border border-[#D67A95] bg-[#C62C5A] shadow-md" />
              <div className="absolute bottom-11 h-6 w-32 -rotate-2 rounded-md border border-[#E8A0B2] bg-[#F7DCE4] shadow-md" />
              <div className="absolute bottom-[68px] left-1/2 -translate-x-1/2 text-[#8D1039] drop-shadow-md">
                <GraduationCap size={88} strokeWidth={1.4} />
              </div>
              <div className="absolute bottom-1 right-0 h-12 w-5 rounded-full bg-[#D64A75]/30 blur-md" />
            </div>
            <div className="absolute bottom-3 right-4 text-[#B92758]/70">
              <Sparkles size={24} />
            </div>
          </div>
        </section>

        {/* LEARNING OVERVIEW + QUICK ACTIONS
            Keep these two cards together in this row. */}

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[0.85fr_1fr]">

          {/* LEARNING OVERVIEW */}

          <Panel className="min-h-[275px]">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#FCE5EC] p-2.5 text-[#B20F45]">
                <TrendingUp size={21} strokeWidth={2.5} />
              </div>

              <div>
                <h2 className="text-lg font-bold tracking-tight text-[#32141F]">
                  Learning Overview
                </h2>
                <p className="mt-0.5 text-[11px] text-[#806D75]">
                  Your saved learning resources
                </p>
              </div>
            </div>

            <LearningDonut
              subjects={subjects.length}
              topics={topics.length}
              materials={materials.length}
              notes={notes.length}
            />
          </Panel>

          {/* QUICK ACTIONS — intentionally stays beside Learning Overview */}

          <Panel className="min-h-[275px]">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#FCE5EC] p-2.5 text-[#B20F45]">
                <Sparkles size={21} strokeWidth={2.5} />
              </div>

              <div>
                <h2 className="text-lg font-bold tracking-tight text-[#32141F]">
                  Quick Actions
                </h2>
                <p className="mt-0.5 text-[11px] text-[#806D75]">
                  Jump straight into your workspace
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <QuickAction
                href="/subjects"
                icon={<Plus size={25} />}
                title="Add Subject"
                description="Create a learning subject"
              />

              <QuickAction
                href="/materials"
                icon={<FileText size={25} />}
                title="My Materials"
                description="Open study resources"
              />

              <QuickAction
                href="/notes"
                icon={<NotebookPen size={25} />}
                title="My Notes"
                description="Read and manage notes"
              />

              <QuickAction
                href="/ai/explain"
                icon={<BrainCircuit size={25} />}
                title="AI Explanation"
                description="Understand a concept"
              />
            </div>
          </Panel>
        </div>

        {/* REVISION PERFORMANCE
            Keep all three revision cards inside this section. */}

        <section>
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-xl bg-[#FCE5EC] p-2.5 text-[#B20F45]">
              <TrendingUp size={21} />
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-tight text-[#32141F]">
                Revision Performance
              </h2>
              <p className="mt-1 text-xs text-[#806D75]">
                Your recorded revision activity and current review schedule.
              </p>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-3">

            {/* CARD 1: REVISION SUMMARY */}

            <Panel className="min-h-[260px]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#32141F]">
                    Revision Summary
                  </p>
                  <p className="mt-1 text-[11px] text-[#806D75]">
                    Your recorded activity
                  </p>
                </div>

                <div className="rounded-xl bg-[#FCE5EC] p-2.5 text-[#A10F3D]">
                  <TrendingUp size={19} />
                </div>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-3xl font-extrabold tracking-tight text-[#32141F]">
                    {totalReviews}
                  </p>
                  <p className="mt-1 text-xs text-[#806D75]">
                    Total reviews
                  </p>
                </div>

                <div>
                  <p className="text-3xl font-extrabold tracking-tight text-[#32141F]">
                    {reviewedTopics}
                  </p>
                  <p className="mt-1 text-xs text-[#806D75]">
                    Topics reviewed
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-[#F4DDE4] bg-[#FFF2F5] p-3">
                <div className="flex items-center gap-2 text-[#A10F3D]">
                  <CalendarDays size={16} />
                  <span className="text-xs font-semibold">
                    {dueToday} topics due today or earlier
                  </span>
                </div>
              </div>

              <Link
                href="/revision"
                className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#A10F3D] transition hover:text-[#760D2C] hover:underline"
              >
                Open Revision
                <ArrowRight size={14} />
              </Link>
            </Panel>

            {/* CARD 2: CONFIDENCE */}

            <Panel className="min-h-[260px]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#32141F]">
                    Confidence Breakdown
                  </p>
                  <p className="mt-1 text-[11px] text-[#806D75]">
                    How you rated your revision sessions
                  </p>
                </div>

                <div className="rounded-xl bg-[#FCE5EC] p-2.5 text-[#A10F3D]">
                  <Target size={19} />
                </div>
              </div>

              {totalReviews > 0 ? (
                <>
                  <div className="mt-7 flex h-3 overflow-hidden rounded-full bg-[#F6E9ED]">
                    {confidenceItems.map((item) => (
                      <div
                        key={item.key}
                        style={{
                          width: `${(confidenceCounts[item.key] / totalReviews) * 100}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    ))}
                  </div>

                  <div className="mt-6 space-y-4">
                    {confidenceItems.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-xs font-medium text-[#806D75]">
                            {item.label}
                          </span>
                        </div>

                        <span className="text-sm font-bold text-[#32141F]">
                          {confidenceCounts[item.key]}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="mt-8 rounded-xl border border-dashed border-[#EBD3DB] bg-[#FFF5F7] p-5 text-center">
                  <Target
                    className="mx-auto text-[#B43A61]"
                    size={25}
                  />
                  <p className="mt-3 text-xs leading-5 text-[#806D75]">
                    Complete your first revision to see your confidence
                    breakdown.
                  </p>
                </div>
              )}
            </Panel>

            {/* CARD 3: WEEKLY ACTIVITY */}

            <Panel className="min-h-[260px]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#32141F]">
                    Weekly Activity
                  </p>
                  <p className="mt-1 text-[11px] text-[#806D75]">
                    Last seven days
                  </p>
                </div>

                <div className="rounded-xl bg-[#FCE5EC] p-2.5 text-[#A10F3D]">
                  <CalendarDays size={19} />
                </div>
              </div>

              <div className="mt-6">
                <RevisionBars sessions={sessions} />
              </div>
            </Panel>
          </div>
        </section>

        {/* LOWER ROW: MY SUBJECTS + WEAK TOPICS ONLY */}

        <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-[1.2fr_1fr]">

          {/* MY SUBJECTS */}

          <Panel className="min-h-[275px]">
            <SectionHeading
              title="My Subjects"
              description="Continue exploring your learning subjects."
              href="/subjects"
              linkLabel="View All"
            />

            {subjects.length > 0 ? (
              <div className="space-y-2">
                {subjects.slice(0, 4).map((subject, index) => {
                  const count = subjectTopicCount(subject.id);

                  const subjectColors = [
                    "#A10F3D",
                    "#E16A91",
                    "#E99535",
                    "#A83BB7",
                  ];

                  const subjectColor =
                    subject.color || subjectColors[index % subjectColors.length];

                  return (
                    <Link
                      key={subject.id}
                      href={`/subjects/${subject.id}`}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-3 transition hover:border-[#F1D5DE] hover:bg-[#FFF5F7]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: `${subjectColor}18`,
                            color: subjectColor,
                          }}
                        >
                          <BookOpen size={19} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#32141F]">
                            {subject.name}
                          </p>
                          <p className="mt-1 text-[11px] text-[#806D75]">
                            {count} {count === 1 ? "topic" : "topics"}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span className="hidden rounded-full bg-[#FCEBF0] px-3 py-1 text-[10px] font-semibold text-[#A10F3D] sm:inline-flex">
                          {count} {count === 1 ? "Topic" : "Topics"}
                        </span>

                        <ArrowRight
                          size={16}
                          className="text-[#B79AA4] transition group-hover:translate-x-1 group-hover:text-[#A10F3D]"
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#EBD3DB] bg-[#FFF8FA] px-4 py-8 text-center">
                <BookOpen className="mx-auto text-[#A10F3D]" size={25} />
                <p className="mt-3 text-sm font-semibold text-[#32141F]">
                  No subjects yet
                </p>
                <p className="mt-1 text-xs text-[#806D75]">
                  Add your first subject to begin.
                </p>

                <Link
                  href="/subjects"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#A10F3D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#760D2C]"
                >
                  Add Subject
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </Panel>

          {/* WEAK TOPICS */}

          <Panel className="min-h-[275px]">
            <SectionHeading
              title="Weak Topics"
              description="Topics that may need another revision."
              href="/revision/insights"
              linkLabel="View All"
            />

            <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#F4E1C7] bg-[#FFF8EC] p-3">
              <CircleAlert
                size={17}
                className="shrink-0 text-[#C48A35]"
              />
              <p className="text-[10px] leading-5 text-[#88652F]">
                Based on at least two Again or Hard ratings in the last three
                reviews.
              </p>
            </div>

            {attentionTopics.length > 0 ? (
              <div className="space-y-2">
                {attentionTopics.slice(0, 4).map((item) => {
                  const subjectName =
                    subjects.find(
                      (subject) => subject.id === item.subject_id,
                    )?.name ?? "Subject";

                  return (
                    <Link
                      key={item.id}
                      href={`/subjects/${item.subject_id}/topics/${item.topic_id}`}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-3 transition hover:border-[#F1D5DE] hover:bg-[#FFF5F7]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCE5EC] text-[#A10F3D]">
                          <CircleAlert size={18} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#32141F]">
                            {item.name}
                          </p>
                          <p className="mt-1 truncate text-[11px] text-[#806D75]">
                            {subjectName} · {item.review_count} reviews
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full border border-[#F3C4D1] bg-[#FCE5EC] px-3 py-1 text-[10px] font-bold text-[#A10F3D]">
                        Weak
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-[#DCEDE2] bg-[#F3FAF5] px-4 py-8 text-center">
                <CheckCircle2
                  className="mx-auto text-[#579777]"
                  size={25}
                />
                <p className="mt-3 text-sm font-semibold text-[#32141F]">
                  No flagged topics
                </p>
                <p className="mt-1 text-xs leading-5 text-[#806D75]">
                  Topics with fewer than three reviews are not classified.
                </p>
              </div>
            )}
          </Panel>
        </div>

        {/* BOTTOM GO TO SUBJECT BANNER */}

        <section className="relative isolate flex min-h-[115px] items-center justify-between gap-3 overflow-hidden rounded-[24px] border border-[#F3C2D0] bg-gradient-to-r from-[#F9C4D4] via-[#F8D5DF] to-[#F7C1D1] px-4 py-5 shadow-[0_5px_18px_rgba(161,15,61,0.05)] sm:gap-6 sm:px-10 sm:py-6">

          <div className="pointer-events-none absolute -left-8 top-2 h-24 w-24 rounded-full bg-white/20" />

          <div className="pointer-events-none absolute left-[45%] top-4 h-5 w-5 rounded-full bg-white/25" />

          {/* Left content: book illustration and message */}

          <div className="relative z-10 flex min-w-0 flex-1 items-center gap-3 sm:gap-5">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E9A8BA] bg-white/40 text-[#A10F3D] shadow-sm sm:h-16 sm:w-16">
              <BookOpenText
                size={32}
                strokeWidth={1.5}
                className="sm:hidden"
              />

              <BookOpenText
                size={43}
                strokeWidth={1.4}
                className="hidden sm:block"
              />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold leading-5 text-[#762B3D] sm:text-sm">
                Keep learning, one step at a time.
              </p>

              <p className="mt-1 hidden text-xs text-[#8B5264] sm:block">
                Explore your subjects and continue making progress.
              </p>
            </div>

          </div>

          {/* Action button */}

          <Link
            href="/subjects"
            className="relative z-20 inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#A10F3D] px-3.5 py-2.5 text-xs font-bold text-white shadow-[0_5px_12px_rgba(118,13,44,0.18)] transition hover:-translate-y-0.5 hover:bg-[#760D2C] sm:min-h-12 sm:gap-2 sm:px-6 sm:py-3 sm:text-sm"
          >
            Go to Subject
            <ArrowRight size={15} />
          </Link>

          <Sparkles
            size={17}
            className="pointer-events-none absolute right-3 top-3 text-[#C43C69]/60"
          />

        </section>

        <footer className="pb-2 text-center text-[11px] text-[#A18F95]">
          StudySpark AI · Your personal learning workspace
        </footer>
      </div>
    </main>
  );
}

/* QUICK ACTION TILE */

function QuickAction({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex min-h-[105px] flex-col items-center justify-center gap-2.5 rounded-2xl border border-[#F3D4DE] bg-[#FCE8EE] p-3 text-center transition duration-200 hover:-translate-y-0.5 hover:border-[#E9B5C5] hover:bg-[#F9D9E3] hover:shadow-[0_5px_14px_rgba(161,15,61,0.08)]"
    >
      <div className="text-[#A10F3D] transition group-hover:scale-110">
        {icon}
      </div>

      <div>
        <p className="text-xs font-bold text-[#76112F]">{title}</p>
        <p className="mt-1 text-[10px] leading-4 text-[#98717E]">
          {description}
        </p>
      </div>
    </Link>
  );
}

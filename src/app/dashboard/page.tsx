
/**
 * ============================================================
 * FILE: src/app/dashboard/page.tsx
 * FEATURE: Student Dashboard
 * SCREEN: Dashboard Overview
 * STATUS: IN PROGRESS
 * ============================================================
 *
 * PURPOSE:
 * Display the student's real learning data and provide
 * quick access to the main StudySpark AI features.
 *
 * DEVELOPMENT PLAN:
 * STEP 1 — AUTHENTICATION
 * [x] Verify the logged-in user.
 * [x] Redirect unauthenticated users.
 * [x] Retrieve the user's profile.
 *
 * STEP 2 — REAL DATABASE DATA
 * [x] Retrieve the user's subjects.
 * [x] Retrieve the user's topics.
 * [x] Retrieve the user's materials.
 * [x] Retrieve the user's notes.
 * [x] Calculate counts from retrieved records.
 *
 * STEP 3 — DASHBOARD UI
 * [x] Build the new desktop sidebar.
 * [x] Build the responsive dashboard layout.
 * [x] Add quick-action links.
 * [x] Add real subject and topic information.
 * [x] Remove fabricated progress information.
 *
 * REMAINING:
 * [ ] Add real study-session tracking.
 * [ ] Add quiz performance after quiz implementation.
 * [ ] Add revision recommendations after revision implementation.
 * [ ] Add functional global search.
 * [ ] Add dashboard loading and error states.
 * [ ] Complete responsive and accessibility testing.
 *
 * DEPENDENCIES:
 * - Supabase authentication
 * - profiles, subjects, topics, materials, notes tables
 * - DesktopNavigation and MobileNavigation
 *
 * CURRENT WORK:
 * First functional dashboard redesign.
 *
 * NEXT TASK:
 * Test database results and responsive layout.
 * ============================================================
 */

import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { logoutAction } from "@/app/auth/actions";

import {
  DesktopNavigation,
  MobileNavigation,
} from "@/components/dashboard/dashboard-navigation";

import {
  Sparkles,
  Settings,
  LogOut,
  BookOpen,
  FileText,
  NotebookPen,
  BrainCircuit,
  ArrowRight,
  Plus,
  GraduationCap,
} from "lucide-react";

function Sidebar() {
  return (
    <aside className="hidden min-h-screen w-[248px] shrink-0 flex-col border-r border-border bg-surface px-5 py-6 lg:flex">
      <Link href="/dashboard" className="mb-10 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
          <Sparkles size={21} />
        </div>

        <div>
          <h1 className="text-base font-bold tracking-tight">
            StudySpark AI
          </h1>
          <p className="text-xs text-text-muted">
            Your learning space
          </p>
        </div>
      </Link>

      <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
        Workspace
      </p>

      <DesktopNavigation />

      <div className="mt-auto space-y-1 border-t border-border pt-5">
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-text-secondary transition hover:bg-surface-secondary hover:text-foreground"
        >
          <Settings size={19} />
          Settings
        </Link>

        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-text-secondary transition hover:bg-danger-soft hover:text-danger"
          >
            <LogOut size={19} />
            Log out
          </button>
        </form>
      </div>
    </aside>
  );
}

function StatItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof BookOpen;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
        <Icon size={19} />
      </div>

      <div className="min-w-0">
        <p className="text-xl font-bold tabular-nums">{value}</p>
        <p className="truncate text-xs text-text-secondary">{label}</p>
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const supabase = await createClient();

  // Authentication
  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect("/auth/login");
  }

  // Fetch the profile and the student's learning records.
  const [
    { data: profile },
    { data: subjectsData },
    { data: topicsData },
    { data: materialsData },
    { data: notesData },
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
  ]);

  const displayName = profile?.display_name || "Student";

  const subjects = subjectsData ?? [];
  const topics = topicsData ?? [];
  const materials = materialsData ?? [];
  const notes = notesData ?? [];

  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="min-h-screen bg-background lg:flex">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-[1440px] px-4 py-6 pb-28 sm:px-6 lg:px-10 lg:py-9">
          {/* Page heading */}
          <header className="mb-8">
            <p className="text-sm text-text-secondary">{today}</p>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Good to see you, {displayName}!
                </h1>

                <p className="mt-1 text-sm text-text-secondary">
                  What would you like to learn today?
                </p>
              </div>

              <Link
                href="/settings"
                aria-label="Open settings"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-text-secondary hover:text-brand"
              >
                <Settings size={19} />
              </Link>
            </div>
          </header>

          {/* Welcome section */}
          <section className="mb-8 overflow-hidden rounded-2xl border border-[#ead5da] bg-brand-soft p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-xs font-semibold text-brand">
                  <Sparkles size={14} />
                  YOUR LEARNING WORKSPACE
                </div>

                <h2 className="text-2xl font-bold leading-tight text-foreground sm:text-3xl">
                  Learn at your own pace.
                  <br />
                  Make every session count.
                </h2>

                <p className="mt-3 max-w-md text-sm leading-6 text-text-secondary">
                  Organize your subjects, understand your study
                  materials and create notes with AI assistance.
                </p>

                <Link
                  href="/subjects"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
                >
                  Explore my subjects
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="hidden h-28 w-28 shrink-0 items-center justify-center rounded-3xl bg-white/70 text-brand sm:flex">
                <GraduationCap size={64} strokeWidth={1.2} />
              </div>
            </div>
          </section>

          {/* Real database statistics */}
          <section className="mb-9">
            <div className="mb-4">
              <h2 className="text-base font-bold">Your learning overview</h2>
              <p className="mt-1 text-xs text-text-secondary">
                Counts based on your saved learning data
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <StatItem
                label="Subjects"
                value={subjects.length}
                icon={BookOpen}
              />

              <StatItem
                label="Topics"
                value={topics.length}
                icon={BrainCircuit}
              />

              <StatItem
                label="Materials"
                value={materials.length}
                icon={FileText}
              />

              <StatItem
                label="Notes"
                value={notes.length}
                icon={NotebookPen}
              />
            </div>
          </section>

          {/* Quick actions */}
          <section className="mb-9">
            <h2 className="mb-4 text-base font-bold">Quick actions</h2>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Link
                href="/subjects"
                className="group flex items-center justify-between rounded-xl border border-border bg-surface p-4 transition hover:border-brand/40 hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-brand-soft p-3 text-brand">
                    <Plus size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Add subject</p>
                    <p className="mt-1 text-xs text-text-secondary">
                      Organize your learning
                    </p>
                  </div>
                </div>
                <ArrowRight size={17} className="text-text-muted group-hover:text-brand" />
              </Link>

              <Link
                href="/materials"
                className="group flex items-center justify-between rounded-xl border border-border bg-surface p-4 transition hover:border-brand/40 hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-brand-soft p-3 text-brand">
                    <FileText size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">My materials</p>
                    <p className="mt-1 text-xs text-text-secondary">
                      Open study resources
                    </p>
                  </div>
                </div>
                <ArrowRight size={17} className="text-text-muted group-hover:text-brand" />
              </Link>

              <Link
                href="/notes"
                className="group flex items-center justify-between rounded-xl border border-border bg-surface p-4 transition hover:border-brand/40 hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-brand-soft p-3 text-brand">
                    <NotebookPen size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">My notes</p>
                    <p className="mt-1 text-xs text-text-secondary">
                      Review saved notes
                    </p>
                  </div>
                </div>
                <ArrowRight size={17} className="text-text-muted group-hover:text-brand" />
              </Link>

              <Link
                href="/ai/explain"
                className="group flex items-center justify-between rounded-xl border border-border bg-surface p-4 transition hover:border-brand/40 hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-brand-soft p-3 text-brand">
                    <BrainCircuit size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">AI explanation</p>
                    <p className="mt-1 text-xs text-text-secondary">
                      Understand a concept
                    </p>
                  </div>
                </div>
                <ArrowRight size={17} className="text-text-muted group-hover:text-brand" />
              </Link>
            </div>
          </section>

          {/* Actual subjects */}
          <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">My subjects</h2>
                <p className="mt-1 text-xs text-text-secondary">
                  Your subjects saved in StudySpark AI
                </p>
              </div>

              <Link
                href="/subjects"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-hover"
              >
                View all
                <ArrowRight size={16} />
              </Link>
            </div>

            {subjects.length > 0 ? (
              <div className="divide-y divide-border">
                {subjects.slice(0, 6).map((subject) => {
                  const topicCount = topics.filter(
                    (topic) => topic.subject_id === subject.id
                  ).length;

                  return (
                    <Link
                      key={subject.id}
                      href={`/subjects/${subject.id}`}
                      className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                          <BookOpen size={19} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {subject.name}
                          </p>
                          <p className="mt-1 text-xs text-text-secondary">
                            {topicCount} {topicCount === 1 ? "topic" : "topics"}
                          </p>
                        </div>
                      </div>

                      <ArrowRight
                        size={17}
                        className="shrink-0 text-text-muted"
                      />
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border-strong px-5 py-10 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <BookOpen size={23} />
                </div>

                <h3 className="text-sm font-semibold">
                  Your learning space starts here
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-text-secondary">
                  You haven't added any subjects yet. Create your first
                  subject to organize topics, materials and notes.
                </p>

                <Link
                  href="/subjects"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
                >
                  Add your first subject
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </section>

          <footer className="mt-8 text-center text-xs text-text-muted">
            StudySpark AI · Your personal study workspace
          </footer>
        </div>
      </main>

      <MobileNavigation />
    </div>
  );
}

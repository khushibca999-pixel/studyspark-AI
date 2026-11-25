import Link from "next/link";
import type { ElementType } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logoutAction } from "@/app/auth/actions";

import {
  BookOpen,
  Brain,
  ChartNoAxesColumnIncreasing,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Home,
  Layers3,
  NotebookPen,
  LogOut,
  Play,
  Search,
  Settings,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";

const subjects = [
  {
    name: "Computer Science",
    icon: "💻",
    color: "bg-blue-50",
    progress: 80,
    completed: "8 / 10 topics",
  },
  {
    name: "English",
    icon: "📚",
    color: "bg-purple-50",
    progress: 70,
    completed: "5 / 7 topics",
  },
  {
    name: "Web Development",
    icon: "⌨️",
    color: "bg-emerald-50",
    progress: 75,
    completed: "6 / 8 topics",
  },
];

const activities = [
  { day: "Mon", height: "h-14" },
  { day: "Tue", height: "h-9" },
  { day: "Wed", height: "h-20" },
  { day: "Thu", height: "h-12" },
  { day: "Fri", height: "h-10" },
  { day: "Sat", height: "h-24" },
  { day: "Sun", height: "h-14" },
];

const revisions = [
  { name: "JavaScript Arrays", subject: "Web Development" },
  { name: "CSS Grid", subject: "Web Development" },
  { name: "English Vocabulary", subject: "English" },
];

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "My Subjects", href: "/subjects", icon: BookOpen },
  { name: "Materials", href: "/materials", icon: FileText },
  { name: "Notes", href: "/notes", icon: FileText },
  { name: "Flashcards", href: "/flashcards", icon: Layers3 },
  { name: "Quizzes", href: "/quizzes", icon: CheckCircle2 },
  {
    name: "Progress",
    href: "/progress",
    icon: ChartNoAxesColumnIncreasing,
  },
];

function Sidebar() {
  return (
    <aside className="hidden min-h-screen w-64 shrink-0 flex-col bg-[#202b46] p-5 text-white lg:flex">
      <div className="mb-10 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7754c8]">
          <Sparkles size={23} />
        </div>

        <div>
          <h1 className="text-lg font-bold">StudySpark AI</h1>
          <p className="text-xs text-slate-300">Your learning space</p>
        </div>
      </div>

      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Workspace
      </p>

      <nav className="space-y-2">
        {navigation.map((item, index) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                index === 0
                  ? "bg-[#7754c8] text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-2 border-t border-white/15 pt-5">
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-white/10"
        >
          <Settings size={19} />
          Settings
        </Link>

        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={19} />
            Log out
          </button>
        </form>
      </div>
      
    </aside>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  icon: ElementType;
  color: string;
}) {
  return (
    <div className={`${color} rounded-2xl border border-white p-4`}>
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/70">
          <Icon size={20} className="text-[#7754c8]" />
        </div>

        <p className="text-sm text-[#586179]">{title}</p>
      </div>

      <p className="text-2xl font-bold text-[#202b46]">{value}</p>
    </div>
  );
}

export default async function DashboardPage() {
  // 1. Connect to Supabase
  const supabase = await createClient();

  // 2. Check whether the user is logged in
  const { data: claimsData, error } =
    await supabase.auth.getClaims();

  // 3. Get the logged-in user's ID
  const userId = claimsData?.claims?.sub;

  // 4. If the user is not logged in, send them to login
  if (error || !userId) {
    redirect("/auth/login");
  }

  // 5. Fetch their profile from the database
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", userId)
    .maybeSingle();

  // 6. Get their name, or use "Student" if it's missing
  const displayName = profile?.display_name || "Student";
  
  return (
    <div className="min-h-screen lg:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        {/* Top header */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Monday, November 24</p>
            <h2 className="mt-1 text-xl font-bold sm:text-2xl">
              Good to see you, {displayName}! 👋
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-[#e8e4dc] bg-white px-4 py-2.5 sm:flex">
              <Search size={17} className="text-slate-400" />
              <input
                placeholder="Search your learning space..."
                className="w-48 border-none bg-transparent text-sm outline-none"
              />
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ede5fa] text-lg">
              👩🏻
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="mb-6 overflow-hidden rounded-3xl bg-[#ede5fa] p-6 sm:p-8">
          <div className="grid items-center gap-6 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-semibold text-[#7754c8]">
                YOUR LEARNING JOURNEY
              </p>

              <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
                Let&apos;s make today count.
              </h1>

              <p className="mt-2 text-slate-600">
                Small steps add up to big learning.
              </p>

              <div className="mt-6 rounded-2xl bg-[#faf7f0] p-4">
                <p className="text-xs text-slate-500">
                  Continue where you left off
                </p>

                <p className="mt-1 font-semibold">
                  Computer Science · JavaScript Arrays
                </p>

                <div className="mt-3 flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-[70%] rounded-full bg-[#7754c8]" />
                  </div>

                  <span className="text-xs font-semibold">70%</span>
                </div>

                <button className="mt-4 flex items-center gap-2 rounded-xl bg-[#7754c8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#6443b4]">
                  Continue learning
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>

            <div className="hidden items-center justify-center md:flex">
              <div className="text-center">
                <div className="text-8xl">🎓</div>
                <div className="mt-3 text-6xl">📚</div>
                <p className="mt-3 font-semibold text-[#7754c8]">
                  Learn. Practice. Grow.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard
            title="Subjects"
            value="4"
            icon={BookOpen}
            color="bg-[#ddf3e8]"
          />

          <StatCard
            title="Topics"
            value="18"
            icon={Brain}
            color="bg-[#ede5fa]"
          />

          <StatCard
            title="Study sessions"
            value="12"
            icon={Clock3}
            color="bg-[#fceccb]"
          />

          <StatCard
            title="Average quiz score"
            value="82%"
            icon={Trophy}
            color="bg-[#ddf3e8]"
          />
        </section>

        {/* Subjects and activity */}
        <section className="mb-6 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
          <div className="rounded-2xl border border-[#e8e4dc] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Your subjects</h2>

              <Link
                href="/subjects"
                className="flex items-center gap-1 text-sm font-semibold text-[#7754c8]"
              >
                View all <ChevronRight size={16} />
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {subjects.map((subject) => (
                <div
                  key={subject.name}
                  className="rounded-2xl border border-[#e8e4dc] p-4 transition hover:-translate-y-1 hover:shadow-sm"
                >
                  <div
                    className={`${subject.color} mb-3 flex h-12 w-12 items-center justify-center rounded-xl text-2xl`}
                  >
                    {subject.icon}
                  </div>

                  <h3 className="font-semibold">{subject.name}</h3>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#48a98a]"
                      style={{ width: `${subject.progress}%` }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    {subject.completed}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly activity */}
          <div className="rounded-2xl border border-[#e8e4dc] bg-white p-5">
            <h2 className="text-lg font-bold">Weekly activity</h2>

            <p className="mt-1 text-sm text-slate-500">
              Your learning sessions
            </p>

            <div className="mt-6 flex h-36 items-end justify-between gap-2">
              {activities.map((activity, index) => (
                <div
                  key={activity.day}
                  className="flex flex-1 flex-col items-center gap-2"
                >
                  <div
                    className={`${activity.height} w-full max-w-9 rounded-t-lg ${
                      index === 5 ? "bg-[#7754c8]" : "bg-[#d9cdf4]"
                    }`}
                  />

                  <span className="text-xs text-slate-500">
                    {activity.day}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Focus and revision */}
        <section className="grid gap-5 xl:grid-cols-2">
          <div className="rounded-2xl border border-[#e8e4dc] bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#ede5fa] p-3">
                <Target className="text-[#7754c8]" />
              </div>

              <div>
                <h2 className="font-bold">Focus this week</h2>
                <p className="text-sm text-slate-500">
                  Improve your JavaScript skills
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-between text-sm">
              <span>Weekly study goal</span>
              <span className="font-semibold">3 / 5 hours</span>
            </div>

            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[60%] rounded-full bg-[#7754c8]" />
            </div>

            <p className="mt-2 text-xs text-slate-500">
              2 hours left to reach your weekly goal
            </p>
          </div>

          <div className="rounded-2xl border border-[#e8e4dc] bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
              <div className="rounded-xl bg-[#fceccb] p-2">
                <Sparkles size={19} className="text-amber-600" />
              </div>

              <h2 className="font-bold">Recommended revision</h2>
            </div>

            <div className="space-y-3">
              {revisions.map((revision) => (
                <Link
                  href="/topics"
                  key={revision.name}
                  className="flex items-center justify-between rounded-xl border border-[#e8e4dc] p-3 hover:bg-[#faf7f0]"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-[#ede5fa] p-2">
                      <Play size={15} className="text-[#7754c8]" />
                    </div>

                    <div>
                      <p className="text-sm font-semibold">
                        {revision.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {revision.subject}
                      </p>
                    </div>
                  </div>

                  <ChevronRight size={18} className="text-slate-400" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Mobile bottom navigation */}
        <nav className="fixed bottom-0 left-0 right-0 z-10 flex justify-around border-t border-[#e8e4dc] bg-white px-2 py-3 lg:hidden">
          {[
            { label: "Home", icon: Home, href: "/dashboard" },
            { label: "Subjects", icon: BookOpen, href: "/subjects" },
            { label: "Materials", icon: FileText, href: "/materials" },
            { label: "Notes", icon: NotebookPen, href: "/notes" },
            {
              label: "Progress",
              icon: ChartNoAxesColumnIncreasing,
              href: "/progress",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex flex-col items-center gap-1 text-xs text-[#7754c8]"
              >
                <Icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="h-20 lg:hidden" />
      </main>
    </div>
  );
}
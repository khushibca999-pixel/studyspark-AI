
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  UserRound,
  Mail,
  ShieldCheck,
  GraduationCap,
  Settings,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

function SettingsSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-5 text-lg font-bold text-[#762B3D]">{title}</h2>
      {children}
    </section>
  );
}

function SettingsRow({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FCE9ED] text-[#762B3D]">
          <Icon size={20} />
        </div>

        <div className="min-w-0">
          <h3 className="font-semibold text-[#282528]">{title}</h3>
          {description && (
            <p className="mt-1 text-sm leading-6 text-[#74676B]">
              {description}
            </p>
          )}
        </div>
      </div>

      {children}
    </div>
  );
}

export default async function SettingsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/auth/login");
  }

  const displayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    "StudySpark learner";

  const createdAt = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Unavailable";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 pb-8 sm:px-6 lg:px-8">
      {/* Page heading */}
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#FCE9ED] p-3 text-[#762B3D]">
            <Settings size={25} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#282528] sm:text-4xl">
            Settings
          </h1>
        </div>

        <p className="text-sm leading-6 text-[#74676B] sm:text-base">
          Manage your account and view your StudySpark AI information.
        </p>
      </header>

      {/* Account section */}
      <SettingsSection title="Account">
        <div className="space-y-6">
          <SettingsRow
            icon={UserRound}
            title="Profile"
            description="Your account identity"
          >
            <div className="sm:text-right">
              <p className="font-semibold text-[#282528]">{displayName}</p>
              <p className="text-sm text-[#74676B]">StudySpark learner</p>
            </div>
          </SettingsRow>

          <div className="h-px bg-rose-100" />

          <SettingsRow
            icon={Mail}
            title="Email address"
            description="Your registered email address"
          >
            <p className="break-all text-sm font-medium text-[#762B3D] sm:max-w-[280px] sm:text-right">
              {user.email || "No email available"}
            </p>
          </SettingsRow>

          <div className="h-px bg-rose-100" />

          <SettingsRow
            icon={CalendarDays}
            title="Account created"
            description="When you joined StudySpark AI"
          >
            <p className="text-sm font-medium text-[#282528] sm:text-right">
              {createdAt}
            </p>
          </SettingsRow>
        </div>
      </SettingsSection>

      {/* Security section */}
      <SettingsSection title="Security">
        <SettingsRow
          icon={ShieldCheck}
          title="Password"
          description="Reset your password if you want to change or recover it."
        >
          <Link
            href="/auth/forgot-password"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-[#FCE9ED] px-4 py-2 text-sm font-semibold text-[#762B3D] transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66A7D] focus-visible:ring-offset-2"
          >
            Reset password
            <ArrowUpRight size={16} />
          </Link>
        </SettingsRow>
      </SettingsSection>

      {/* Application information */}
      <SettingsSection title="Application">
        <div className="rounded-xl bg-[#FAF8F5] p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#762B3D] text-white">
              <GraduationCap size={24} />
            </div>

            <div>
              <h3 className="font-bold text-[#282528]">StudySpark AI</h3>
              <p className="mt-1 text-sm leading-6 text-[#74676B]">
                Your personal AI-powered learning workspace. Organize your
                subjects, study materials, notes, and explanations in one place.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-[#74676B]">Application</span>
            <span className="text-sm font-semibold text-[#282528]">
              StudySpark AI
            </span>
          </div>

          <div className="h-px bg-rose-100" />

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-[#74676B]">Visual theme</span>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#762B3D]">
              <span className="h-3 w-3 rounded-full bg-[#762B3D]" />
              Balanced Crimson
            </span>
          </div>
        </div>
      </SettingsSection>
    </div>
  );
}

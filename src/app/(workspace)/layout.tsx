import Link from "next/link";
import { redirect } from "next/navigation";
import { Sparkles, LogOut } from "lucide-react";

import { logoutAction } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/server";
import {
  DesktopNavigation,
  MobileNavigation,
} from "@/components/dashboard/dashboard-navigation";

export default async function WorkspaceLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const { data: claimsData, error: authError } = await supabase.auth.getClaims();

  if (authError || !claimsData?.claims?.sub) redirect("/auth/login");

  return (
    <div className="min-h-screen bg-background lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-brand/30 bg-brand px-5 py-6 text-white lg:flex">
        <Link href="/dashboard" className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-white">
            <Sparkles size={21} aria-hidden="true" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight">
              StudySpark AI
            </span>
            <span className="block text-xs text-white/70">
              Your learning space
            </span>
          </div>
        </Link>

        <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-white/65">
          Workspace
        </p>
        <DesktopNavigation />

        <form action={logoutAction} className="mt-auto border-t border-white/20 pt-5">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={19} aria-hidden="true" />
            Log out
          </button>
        </form>
      </aside>

      <div className="min-w-0 flex-1 pb-[calc(var(--mobile-nav-height)+env(safe-area-inset-bottom)+1rem)] lg:pb-0">
        {children}
      </div>

      <MobileNavigation />
    </div>
  );
}

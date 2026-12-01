
/**
 * ============================================================
 * FILE: src/components/dashboard/dashboard-navigation.tsx
 * FEATURE: Application Navigation
 * STATUS: IN PROGRESS
 * ============================================================
 *
 * PURPOSE:
 * Provide shared desktop and mobile navigation.
 *
 * DEVELOPMENT PLAN:
 * [x] Add route-aware active navigation.
 * [x] Remove Flashcards.
 * [x] Apply the burgundy and neutral design system.
 * [x] Provide accessible navigation labels.
 * [ ] Test all destination routes.
 *
 * DEPENDENCIES:
 * - Next.js App Router
 * - lucide-react
 * - globals.css design tokens
 *
 * NEXT TASK:
 * Verify navigation on desktop and mobile.
 * ============================================================
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Home,
  BookOpen,
  FileText,
  NotebookPen,
  BrainCircuit,
  CheckCircle2,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "My Subjects", href: "/subjects", icon: BookOpen },
  { name: "Materials", href: "/materials", icon: FileText },
  { name: "Notes", href: "/notes", icon: NotebookPen },
  { name: "AI Explanation", href: "/ai/explain", icon: BrainCircuit },
  { name: "Quizzes", href: "/quizzes", icon: CheckCircle2 },
  {
    name: "Progress",
    href: "/progress",
    icon: ChartNoAxesColumnIncreasing,
  },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/dashboard") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="space-y-1.5">
      {navigation.map((item) => {
        const Icon = item.icon;
        const isActive = isActivePath(pathname, item.href);

        return (
          <Link
            key={item.name}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors ${
              isActive
                ? "bg-brand text-white shadow-sm"
                : "text-text-secondary hover:bg-brand-soft hover:text-brand"
            }`}
          >
            <Icon size={19} strokeWidth={1.8} />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

const mobileNavigation = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Subjects", href: "/subjects", icon: BookOpen },
  { label: "Materials", href: "/materials", icon: FileText },
  { label: "Notes", href: "/notes", icon: NotebookPen },
  { label: "AI Explain", href: "/ai/explain", icon: BrainCircuit },
  { label: "Progress", href: "/progress", icon: ChartNoAxesColumnIncreasing },
];

export function MobileNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-6 border-t border-border bg-surface px-1 pb-[env(safe-area-inset-bottom)] pt-2 lg:hidden"
    >
      {mobileNavigation.map((item) => {
        const Icon = item.icon;
        const isActive = isActivePath(pathname, item.href);

        return (
          <Link
            key={item.label}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg py-2 text-[10px] font-medium transition-colors ${
              isActive
                ? "text-brand"
                : "text-text-muted hover:text-brand"
            }`}
          >
            <Icon size={20} strokeWidth={isActive ? 2.2 : 1.7} />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

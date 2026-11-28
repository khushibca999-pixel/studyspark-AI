
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Home,
  BookOpen,
  FileText,
  NotebookPen,
  BrainCircuit,
  Layers3,
  CheckCircle2,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "My Subjects", href: "/subjects", icon: BookOpen },
  { name: "Materials", href: "/materials", icon: FileText },
  { name: "Notes", href: "/notes", icon: NotebookPen },
  { name: "AI Explanation", href: "/ai/explain", icon: BrainCircuit },
  { name: "Flashcards", href: "/flashcards", icon: Layers3 },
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
    <nav className="space-y-2">
      {navigation.map((item) => {
        const Icon = item.icon;
        const isActive = isActivePath(pathname, item.href);

        return (
          <Link
            key={item.name}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
              isActive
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
  );
}

const mobileNavigation = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Subjects", href: "/subjects", icon: BookOpen },
  { label: "Materials", href: "/materials", icon: FileText },
  { label: "Notes", href: "/notes", icon: NotebookPen },
  { label: "AI Explain", href: "/ai/explain", icon: BrainCircuit },
  {
    label: "Progress",
    href: "/progress",
    icon: ChartNoAxesColumnIncreasing,
  },
];

export function MobileNavigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-10 grid grid-cols-6 border-t border-[#e8e4dc] bg-white px-1 py-3 lg:hidden">
      {mobileNavigation.map((item) => {
        const Icon = item.icon;
        const isActive = isActivePath(pathname, item.href);

        return (
          <Link
            key={item.label}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-medium transition ${
              isActive
                ? "text-[#7754c8]"
                : "text-slate-500 hover:text-[#7754c8]"
            }`}
          >
            <Icon size={19} />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

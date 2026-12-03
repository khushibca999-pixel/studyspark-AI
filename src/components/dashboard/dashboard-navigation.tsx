"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Home,
  BookOpen,
  FileText,
  NotebookPen,
  BrainCircuit,
  Settings,
  RefreshCw,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "My Subjects", href: "/subjects", icon: BookOpen },
  { name: "Materials", href: "/materials", icon: FileText },
  { name: "Notes", href: "/notes", icon: NotebookPen },
  { name: "AI Explanation", href: "/ai/explain", icon: BrainCircuit },
  { name: "Revision", href: "/revision", icon: RefreshCw },
  { name: "Settings", href: "/settings", icon: Settings },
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
                ? "bg-white/15 text-white shadow-sm ring-1 ring-inset ring-white/15"
                : "text-white/75 hover:bg-white/10 hover:text-white"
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
  { label: "Revision", href: "/revision", icon: RefreshCw },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function MobileNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-7 border-t border-border bg-surface px-1 pb-[env(safe-area-inset-bottom)] pt-2 lg:hidden"
    >
      {mobileNavigation.map((item) => {
        const Icon = item.icon;
        const isActive = isActivePath(pathname, item.href);

        return (
          <Link
            key={item.label}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[9px] font-medium transition-all duration-200 sm:text-[10px] ${
              isActive
                ? "bg-[#FCE5EC] text-[#A10F3D] shadow-sm ring-1 ring-inset ring-[#F3C4D1]"
                : "text-text-muted hover:bg-[#FFF0F3] hover:text-[#A10F3D]"
            }`}
          >
            <Icon size={19} strokeWidth={isActive ? 2.2 : 1.7} />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ComponentType, SVGProps } from "react";
import {
  CheckCircleIcon,
  ClockIcon,
  DashboardIcon,
  ListIcon,
  TagIcon,
} from "@/components/ui/icons";

interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  isActive: (pathname: string, status: string | null) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Visão geral",
    href: "/",
    icon: DashboardIcon,
    isActive: (p) => p === "/",
  },
  {
    label: "Todas as tarefas",
    href: "/tasks",
    icon: ListIcon,
    isActive: (p, s) => p === "/tasks" && s !== "pending" && s !== "completed",
  },
  {
    label: "Pendentes",
    href: "/tasks?status=pending",
    icon: ClockIcon,
    isActive: (p, s) => p === "/tasks" && s === "pending",
  },
  {
    label: "Concluídas",
    href: "/tasks?status=completed",
    icon: CheckCircleIcon,
    isActive: (p, s) => p === "/tasks" && s === "completed",
  },
  {
    label: "Categorias",
    href: "/categories",
    icon: TagIcon,
    isActive: (p) => p.startsWith("/categories"),
  },
];

export function SidebarFallback() {
  return <div className="h-16 shrink-0 lg:h-auto lg:w-64" aria-hidden="true" />;
}

export function Sidebar() {
  const pathname = usePathname();
  const status = useSearchParams().get("status");

  return (
    <aside className="shrink-0 border-b border-lilac/60 bg-card lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex items-center gap-6 px-4 py-3 lg:flex-col lg:items-stretch lg:gap-8 lg:px-5 lg:py-7">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
            <CheckCircleIcon width={22} height={22} />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-semibold text-primary-dark">
              Lavanda
            </span>
            <span className="hidden text-xs text-muted sm:block">
              Todo List 1.1
            </span>
          </span>
        </Link>

        <nav aria-label="Principal" className="min-w-0 flex-1 lg:flex-none">
          <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {NAV_ITEMS.map((item) => {
              const active = item.isActive(pathname, status);
              const Icon = item.icon;
              return (
                <li key={item.href} className="shrink-0">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-lavender text-primary-dark"
                        : "text-muted hover:bg-lavender/60 hover:text-primary-dark"
                    }`}
                  >
                    <Icon
                      width={18}
                      height={18}
                      className={active ? "text-primary" : ""}
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}

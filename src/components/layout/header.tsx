"use client";

import { useNow } from "@/hooks/use-now";
import { formatLongDate } from "@/lib/date";
import { Button } from "@/components/ui/button";
import { PlusIcon, SearchIcon } from "@/components/ui/icons";

interface PageHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  actionLabel: string;
  onAction: () => void;
}

function greeting(hour: number | null): string {
  if (hour === null) return "Olá";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export function PageHeader({ search, onSearchChange, searchPlaceholder, actionLabel, onAction }: PageHeaderProps) {
  const { today, hour } = useNow();

  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="min-h-12">
        <h1 className="text-2xl font-semibold text-ink">{greeting(hour)}!</h1>
        <p className="text-sm text-muted">{formatLongDate(today)}</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative sm:w-72">
          <SearchIcon width={18} height={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full rounded-xl border border-lilac bg-card py-2.5 pl-10 pr-3.5 text-sm placeholder:text-muted/80 focus:border-primary focus:outline-2 focus:outline-primary/20"
          />
        </div>
        <Button onClick={onAction}>
          <PlusIcon width={18} height={18} />
          {actionLabel}
        </Button>
      </div>
    </header>
  );
}

import type { ReactNode } from "react";

interface SummaryCardProps {
  label: string;
  value: number | null;
  icon: ReactNode;
  tone?: "default" | "danger";
}

export function SummaryCard({ label, value, icon, tone = "default" }: SummaryCardProps) {
  const iconClass = tone === "danger" ? "bg-danger-soft text-danger" : "bg-lavender text-primary";
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-card p-5 shadow-card">
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>{icon}</span>
      <div>
        <p className="text-2xl font-semibold leading-none text-ink">{value ?? "—"}</p>
        <p className="mt-1.5 text-sm text-muted">{label}</p>
      </div>
    </div>
  );
}

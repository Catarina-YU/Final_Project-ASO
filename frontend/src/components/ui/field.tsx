import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-xl border border-lilac bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/80 transition-colors focus:border-primary focus:outline-2 focus:outline-primary/20 disabled:bg-lavender/50";

interface FieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string | null;
  children: ReactNode;
}

export function Field({ label, htmlFor, required, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      {children}
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}

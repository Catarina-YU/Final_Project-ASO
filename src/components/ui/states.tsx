import type { ReactNode } from "react";
import { AlertIcon } from "./icons";
import { Button } from "./button";

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <ul className="flex flex-col gap-3" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: rows }, (_, index) => (
        <li key={index} className="flex animate-pulse items-center gap-4 rounded-2xl bg-card p-5 shadow-card">
          <div className="size-5 rounded-md bg-lavender" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-4 w-1/3 rounded bg-lavender" />
            <div className="h-3 w-2/3 rounded bg-lavender/70" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl bg-card px-6 py-10 text-center shadow-card">
      <span className="flex size-12 items-center justify-center rounded-full bg-danger-soft text-danger">
        <AlertIcon width={24} height={24} />
      </span>
      <p className="font-medium">Não foi possível carregar os dados</p>
      <p className="max-w-md text-sm text-muted">{message}</p>
      <Button variant="secondary" onClick={onRetry}>
        Tentar novamente
      </Button>
    </div>
  );
}

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl bg-card px-6 py-12 text-center shadow-card">
      <span className="flex size-12 items-center justify-center rounded-full bg-lavender text-primary">{icon}</span>
      <p className="font-medium">{title}</p>
      <p className="max-w-sm text-sm text-muted">{description}</p>
      {action}
    </div>
  );
}

export function ErrorBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div role="alert" className="flex items-center justify-between gap-3 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
      <span>{message}</span>
      <button type="button" onClick={onDismiss} className="font-medium underline underline-offset-2">
        Fechar
      </button>
    </div>
  );
}

import type { Task } from "@/types";

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})/;

/** `YYYY-MM-DD` de uma data ISO, ou "" se inválida (valor para `<input type="date">`). */
export function toDateInput(value: string | null | undefined): string {
  return value && DATE_ONLY.test(value) ? value.slice(0, 10) : "";
}

function parseDate(value: string): Date | null {
  const match = DATE_ONLY.exec(value);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function formatDueDate(value: string): string {
  const date = parseDate(value);
  if (!date) return value;
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatLongDate(isoDay: string): string {
  const date = parseDate(isoDay);
  if (!date) return "";
  const text = date.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Tarefa atrasada: não concluída e com vencimento anterior a `today` (`YYYY-MM-DD`). */
export function isOverdue(task: Task, today: string): boolean {
  if (task.completed || !task.dueDate || !today) return false;
  const due = toDateInput(task.dueDate);
  return due !== "" && due < today;
}

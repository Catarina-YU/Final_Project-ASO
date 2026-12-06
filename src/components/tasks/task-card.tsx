import { formatDueDate } from "@/lib/date";
import { IconButton } from "@/components/ui/button";
import { CalendarIcon, PencilIcon, TagIcon, TrashIcon } from "@/components/ui/icons";
import type { Task } from "@/types";

interface TaskCardProps {
  task: Task;
  categoryName: string;
  overdue: boolean;
  busy: boolean;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskCard({ task, categoryName, overdue, busy, onToggle, onEdit, onDelete }: TaskCardProps) {
  return (
    <li className="flex items-start gap-4 rounded-2xl bg-card p-4 shadow-card transition-shadow hover:shadow-md sm:p-5">
      <input
        type="checkbox"
        checked={task.completed}
        disabled={busy}
        onChange={() => onToggle(task)}
        aria-label={task.completed ? `Marcar "${task.title}" como pendente` : `Concluir "${task.title}"`}
        className="mt-0.5 size-5 shrink-0 cursor-pointer rounded-md accent-primary disabled:cursor-wait disabled:opacity-60"
      />

      <div className="min-w-0 flex-1">
        <p className={`font-medium ${task.completed ? "text-muted line-through" : "text-ink"}`}>{task.title}</p>
        {task.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{task.description}</p>}

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender px-2.5 py-1 font-medium text-primary-dark">
            <TagIcon width={13} height={13} />
            {categoryName}
          </span>
          {task.dueDate && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium ${
                overdue ? "bg-danger-soft text-danger" : "bg-background text-muted"
              }`}
            >
              <CalendarIcon width={13} height={13} />
              {formatDueDate(task.dueDate)}
              {overdue && " · Atrasada"}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 gap-1">
        <IconButton label={`Editar "${task.title}"`} onClick={() => onEdit(task)}>
          <PencilIcon width={18} height={18} />
        </IconButton>
        <IconButton label={`Excluir "${task.title}"`} tone="danger" onClick={() => onDelete(task)}>
          <TrashIcon width={18} height={18} />
        </IconButton>
      </div>
    </li>
  );
}

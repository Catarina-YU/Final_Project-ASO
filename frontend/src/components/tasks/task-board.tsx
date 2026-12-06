"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useNow } from "@/hooks/use-now";
import { useTasks } from "@/hooks/use-tasks";
import { useTypes } from "@/hooks/use-types";
import { isOverdue } from "@/lib/date";
import { getErrorMessage } from "@/services/api";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { PageHeader } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { inputClass } from "@/components/ui/field";
import { AlertIcon, CheckCircleIcon, ClockIcon, ListIcon, PlusIcon } from "@/components/ui/icons";
import { EmptyState, ErrorBanner, ErrorState, ListSkeleton } from "@/components/ui/states";
import type { Id, Task, TaskStatus } from "@/types";
import { TaskCard } from "./task-card";
import { TaskModal } from "./task-modal";

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "pending", label: "Pendentes" },
  { value: "completed", label: "Concluídas" },
  { value: "overdue", label: "Atrasadas" },
];

function parseStatus(value: string | null): TaskStatus {
  return STATUS_OPTIONS.some((option) => option.value === value) ? (value as TaskStatus) : "all";
}

type ModalState = { mode: "create" } | { mode: "edit"; task: Task } | null;

/** Cabeçalho, resumo (opcional), filtros e lista de tarefas com CRUD completo. */
export function TaskBoard({ showSummary = false }: { showSummary?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const status = parseStatus(useSearchParams().get("status"));
  const { today } = useNow();

  const { tasks, loading, error, reload, create, update, remove, toggle } = useTasks();
  const types = useTypes();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [modal, setModal] = useState<ModalState>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [busyId, setBusyId] = useState<Id | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const typeNames = useMemo(() => new Map(types.types.map((type) => [String(type.id), type.name])), [types.types]);

  function categoryName(task: Task): string {
    return task.type?.name ?? (task.type_id != null ? typeNames.get(String(task.type_id)) : undefined) ?? "Sem categoria";
  }

  const summary = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length;
    return {
      total: tasks.length,
      completed,
      pending: tasks.length - completed,
      overdue: tasks.filter((task) => isOverdue(task, today)).length,
    };
  }, [tasks, today]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (status === "pending" && task.completed) return false;
      if (status === "completed" && !task.completed) return false;
      if (status === "overdue" && !isOverdue(task, today)) return false;
      if (typeFilter && String(task.type_id) !== typeFilter) return false;
      return !term || task.title.toLowerCase().includes(term);
    });
  }, [tasks, status, typeFilter, search, today]);

  const hasFilters = status !== "all" || typeFilter !== "" || search.trim() !== "";

  function changeStatus(value: TaskStatus) {
    router.replace(value === "all" ? pathname : `${pathname}?status=${value}`, { scroll: false });
  }

  function clearFilters() {
    setSearch("");
    setTypeFilter("");
    changeStatus("all");
  }

  async function handleToggle(task: Task) {
    setBusyId(task.id);
    setActionError(null);
    try {
      await toggle(task);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleSubmit(payload: Parameters<typeof create>[0]) {
    if (modal?.mode === "edit") await update(modal.task.id, payload);
    else await create(payload);
    setModal(null);
  }

  async function handleDelete() {
    if (!deleting) return;
    await remove(deleting.id);
    setDeleting(null);
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <PageHeader
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Pesquisar por título"
        actionLabel="Nova tarefa"
        onAction={() => setModal({ mode: "create" })}
      />

      {showSummary && (
        <section aria-label="Resumo" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Total de tarefas" value={error ? null : loading ? null : summary.total} icon={<ListIcon />} />
          <SummaryCard label="Pendentes" value={error ? null : loading ? null : summary.pending} icon={<ClockIcon />} />
          <SummaryCard label="Concluídas" value={error ? null : loading ? null : summary.completed} icon={<CheckCircleIcon />} />
          <SummaryCard
            label="Atrasadas"
            value={error ? null : loading ? null : summary.overdue}
            icon={<AlertIcon />}
            tone="danger"
          />
        </section>
      )}

      <section aria-label="Tarefas" className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Filtrar por status" className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={status === option.value}
                onClick={() => changeStatus(option.value)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  status === option.value
                    ? "bg-primary text-white"
                    : "bg-card text-muted shadow-card hover:bg-lavender hover:text-primary-dark"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            aria-label="Filtrar por categoria"
            disabled={types.types.length === 0}
            className={`${inputClass} md:w-56`}
          >
            <option value="">Todas as categorias</option>
            {types.types.map((type) => (
              <option key={type.id} value={String(type.id)}>
                {type.name}
              </option>
            ))}
          </select>
        </div>

        {actionError && <ErrorBanner message={actionError} onDismiss={() => setActionError(null)} />}

        {loading ? (
          <ListSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : filtered.length === 0 ? (
          tasks.length === 0 ? (
            <EmptyState
              icon={<ListIcon width={24} height={24} />}
              title="Nenhuma tarefa por aqui"
              description="Crie sua primeira tarefa para começar a se organizar."
              action={
                <Button onClick={() => setModal({ mode: "create" })}>
                  <PlusIcon width={18} height={18} />
                  Nova tarefa
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<ListIcon width={24} height={24} />}
              title="Nenhuma tarefa encontrada"
              description="Nenhuma tarefa corresponde aos filtros aplicados."
              action={
                hasFilters && (
                  <Button variant="secondary" onClick={clearFilters}>
                    Limpar filtros
                  </Button>
                )
              }
            />
          )
        ) : (
          <ul className="flex flex-col gap-3">
            {filtered.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                categoryName={categoryName(task)}
                overdue={isOverdue(task, today)}
                busy={busyId === task.id}
                onToggle={handleToggle}
                onEdit={(target) => setModal({ mode: "edit", task: target })}
                onDelete={setDeleting}
              />
            ))}
          </ul>
        )}
      </section>

      {modal && (
        <TaskModal
          key={modal.mode === "edit" ? String(modal.task.id) : "new"}
          task={modal.mode === "edit" ? modal.task : undefined}
          types={types.types}
          typesLoading={types.loading}
          typesError={types.error}
          onRetryTypes={types.reload}
          onSubmit={handleSubmit}
          onClose={() => setModal(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Excluir tarefa"
          message={`Tem certeza de que deseja excluir "${deleting.title}"? Esta ação não pode ser desfeita.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}

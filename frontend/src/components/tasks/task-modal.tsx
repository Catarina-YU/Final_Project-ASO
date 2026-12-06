"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toDateInput } from "@/lib/date";
import { getErrorMessage } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import type { Task, TaskPayload, Type } from "@/types";

interface TaskModalProps {
  /** Tarefa em edição; omitida no cadastro. */
  task?: Task;
  types: Type[];
  typesLoading: boolean;
  typesError: string | null;
  onRetryTypes: () => void;
  onSubmit: (payload: TaskPayload) => Promise<void>;
  onClose: () => void;
}

export function TaskModal({ task, types, typesLoading, typesError, onRetryTypes, onSubmit, onClose }: TaskModalProps) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [dueDate, setDueDate] = useState(toDateInput(task?.dueDate));
  const [typeId, setTypeId] = useState(task?.type_id != null ? String(task.type_id) : "");
  const [errors, setErrors] = useState<{ title?: string; type?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const selectedType = types.find((type) => String(type.id) === typeId);

    const nextErrors: typeof errors = {};
    if (!trimmedTitle) nextErrors.title = "Informe o título da tarefa.";
    if (!selectedType) nextErrors.type = "Selecione uma categoria.";
    setErrors(nextErrors);
    if (!selectedType || !trimmedTitle) return;

    const trimmedDescription = description.trim();
    const payload: TaskPayload = { title: trimmedTitle, type_id: selectedType.id };
    // Campos opcionais: enviados só quando preenchidos; `null` apenas para limpar um valor existente.
    if (trimmedDescription) payload.description = trimmedDescription;
    else if (task?.description) payload.description = null;
    if (dueDate) payload.dueDate = dueDate;
    else if (task?.dueDate) payload.dueDate = null;

    setBusy(true);
    setSubmitError(null);
    try {
      await onSubmit(payload);
    } catch (error) {
      setSubmitError(getErrorMessage(error));
      setBusy(false);
    }
  }

  const noTypes = !typesLoading && !typesError && types.length === 0;

  return (
    <Modal title={task ? "Editar tarefa" : "Nova tarefa"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Field label="Título" htmlFor="task-title" required error={errors.title}>
          <input
            id="task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ex.: Preparar apresentação"
            autoFocus
            className={inputClass}
          />
        </Field>

        <Field label="Descrição" htmlFor="task-description">
          <textarea
            id="task-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            placeholder="Detalhes opcionais"
            className={`${inputClass} resize-none`}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Categoria" htmlFor="task-type" required error={errors.type}>
            <select
              id="task-type"
              value={typeId}
              onChange={(event) => setTypeId(event.target.value)}
              disabled={typesLoading || types.length === 0}
              className={inputClass}
            >
              <option value="">{typesLoading ? "Carregando..." : "Selecione"}</option>
              {types.map((type) => (
                <option key={type.id} value={String(type.id)}>
                  {type.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Vencimento" htmlFor="task-due-date">
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        {typesError && (
          <p className="text-sm text-danger">
            Não foi possível carregar as categorias: {typesError}{" "}
            <button type="button" onClick={onRetryTypes} className="font-medium underline underline-offset-2">
              Tentar novamente
            </button>
          </p>
        )}
        {noTypes && (
          <p className="text-sm text-muted">
            Nenhuma categoria cadastrada.{" "}
            <Link href="/categories" className="font-medium text-primary underline underline-offset-2">
              Crie uma categoria
            </Link>{" "}
            para continuar.
          </p>
        )}
        {submitError && (
          <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            {submitError}
          </p>
        )}

        <div className="mt-2 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancelar
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Salvando..." : task ? "Salvar alterações" : "Criar tarefa"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { getErrorMessage } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import type { Type, TypePayload } from "@/types";

interface TypeModalProps {
  /** Categoria em edição; omitida no cadastro. */
  type?: Type;
  onSubmit: (payload: TypePayload) => Promise<void>;
  onClose: () => void;
}

export function TypeModal({ type, onSubmit, onClose }: TypeModalProps) {
  const [name, setName] = useState(type?.name ?? "");
  const [description, setDescription] = useState(type?.description ?? "");
  const [nameError, setNameError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError("Informe o nome da categoria.");
      return;
    }
    setNameError(null);

    const trimmedDescription = description.trim();
    const payload: TypePayload = { name: trimmedName };
    if (trimmedDescription) payload.description = trimmedDescription;
    else if (type?.description) payload.description = null;

    setBusy(true);
    setSubmitError(null);
    try {
      await onSubmit(payload);
    } catch (error) {
      setSubmitError(getErrorMessage(error));
      setBusy(false);
    }
  }

  return (
    <Modal title={type ? "Editar categoria" : "Nova categoria"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Field label="Nome" htmlFor="type-name" required error={nameError}>
          <input
            id="type-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex.: Trabalho"
            autoFocus
            className={inputClass}
          />
        </Field>

        <Field label="Descrição" htmlFor="type-description">
          <textarea
            id="type-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            placeholder="Detalhes opcionais"
            className={`${inputClass} resize-none`}
          />
        </Field>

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
            {busy ? "Salvando..." : type ? "Salvar alterações" : "Criar categoria"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

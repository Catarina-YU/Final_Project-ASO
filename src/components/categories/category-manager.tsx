"use client";

import { useMemo, useState } from "react";
import { useTypes } from "@/hooks/use-types";
import { PageHeader } from "@/components/layout/header";
import { Button, IconButton } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PencilIcon, PlusIcon, TagIcon, TrashIcon } from "@/components/ui/icons";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui/states";
import type { Type, TypePayload } from "@/types";
import { TypeModal } from "./type-modal";

type ModalState = { mode: "create" } | { mode: "edit"; type: Type } | null;

export function CategoryManager() {
  const { types, loading, error, reload, create, update, remove } = useTypes();
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<ModalState>(null);
  const [deleting, setDeleting] = useState<Type | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return types.filter((type) => !term || type.name.toLowerCase().includes(term));
  }, [types, search]);

  async function handleSubmit(payload: TypePayload) {
    if (modal?.mode === "edit") await update(modal.type.id, payload);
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
        searchPlaceholder="Pesquisar categorias"
        actionLabel="Nova categoria"
        onAction={() => setModal({ mode: "create" })}
      />

      <section aria-label="Categorias" className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Categorias</h2>

        {loading ? (
          <ListSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : filtered.length === 0 ? (
          types.length === 0 ? (
            <EmptyState
              icon={<TagIcon width={24} height={24} />}
              title="Nenhuma categoria cadastrada"
              description="Crie categorias para organizar suas tarefas."
              action={
                <Button onClick={() => setModal({ mode: "create" })}>
                  <PlusIcon width={18} height={18} />
                  Nova categoria
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<TagIcon width={24} height={24} />}
              title="Nenhuma categoria encontrada"
              description="Nenhuma categoria corresponde à pesquisa."
            />
          )
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {filtered.map((type) => (
              <li key={type.id} className="flex items-start gap-4 rounded-2xl bg-card p-5 shadow-card">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lavender text-primary">
                  <TagIcon width={20} height={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{type.name}</p>
                  {type.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{type.description}</p>}
                </div>
                <div className="flex shrink-0 gap-1">
                  <IconButton label={`Editar "${type.name}"`} onClick={() => setModal({ mode: "edit", type })}>
                    <PencilIcon width={18} height={18} />
                  </IconButton>
                  <IconButton label={`Excluir "${type.name}"`} tone="danger" onClick={() => setDeleting(type)}>
                    <TrashIcon width={18} height={18} />
                  </IconButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {modal && (
        <TypeModal
          key={modal.mode === "edit" ? String(modal.type.id) : "new"}
          type={modal.mode === "edit" ? modal.type : undefined}
          onSubmit={handleSubmit}
          onClose={() => setModal(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Excluir categoria"
          message={`Tem certeza de que deseja excluir a categoria "${deleting.name}"? Esta ação não pode ser desfeita.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}

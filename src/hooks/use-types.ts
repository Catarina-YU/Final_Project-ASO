"use client";

import { useCallback } from "react";
import { typeService } from "@/services/type-service";
import type { Id, TypePayload } from "@/types";
import { useAsyncList } from "./use-async-list";

/** Lista de categorias + operações. Mutations lançam erro e atualizam a lista ao concluir. */
export function useTypes() {
  const { items, loading, error, refresh, reload } = useAsyncList(typeService.list);

  const create = useCallback(
    async (payload: TypePayload) => {
      await typeService.create(payload);
      await refresh();
    },
    [refresh],
  );

  const update = useCallback(
    async (id: Id, payload: TypePayload) => {
      await typeService.update(id, payload);
      await refresh();
    },
    [refresh],
  );

  const remove = useCallback(
    async (id: Id) => {
      await typeService.remove(id);
      await refresh();
    },
    [refresh],
  );

  return { types: items, loading, error, reload, create, update, remove };
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "@/services/api";

interface ListState<T> {
  items: T[];
  loading: boolean;
  error: string | null;
}

/** Carrega uma lista da API e expõe estados de carregamento/erro e recarga. */
export function useAsyncList<T>(fetcher: () => Promise<T[]>) {
  const [state, setState] = useState<ListState<T>>({ items: [], loading: true, error: null });

  /** Busca sem acionar o estado de loading (atualização silenciosa após mutações). */
  const refresh = useCallback(async () => {
    try {
      const items = await fetcher();
      setState({ items, loading: false, error: null });
    } catch (error) {
      setState((current) => ({ ...current, loading: false, error: getErrorMessage(error) }));
    }
  }, [fetcher]);

  /** Recarrega exibindo o estado de loading (botão "tentar novamente"). */
  const reload = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }));
    await refresh();
  }, [refresh]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { ...state, refresh, reload };
}

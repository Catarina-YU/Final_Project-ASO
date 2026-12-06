"use client";

import { useCallback } from "react";
import { taskService } from "@/services/task-service";
import type { Id, Task, TaskPayload } from "@/types";
import { useAsyncList } from "./use-async-list";

/** Lista de tarefas + operações. Mutations lançam erro e atualizam a lista ao concluir. */
export function useTasks() {
  const { items, loading, error, refresh, reload } = useAsyncList(taskService.list);

  const create = useCallback(
    async (payload: TaskPayload) => {
      await taskService.create(payload);
      await refresh();
    },
    [refresh],
  );

  const update = useCallback(
    async (id: Id, payload: TaskPayload) => {
      await taskService.update(id, payload);
      await refresh();
    },
    [refresh],
  );

  const remove = useCallback(
    async (id: Id) => {
      await taskService.remove(id);
      await refresh();
    },
    [refresh],
  );

  const toggle = useCallback(
    async (task: Task) => {
      if (task.completed) await taskService.uncomplete(task.id);
      else await taskService.complete(task.id);
      await refresh();
    },
    [refresh],
  );

  return { tasks: items, loading, error, reload, create, update, remove, toggle };
}

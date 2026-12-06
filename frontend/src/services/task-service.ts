import type { Id, Task, TaskPayload } from "@/types";
import { ApiError, asId, asText, idPath, isRecord, request, unwrapItem, unwrapList } from "./api";
import { normalizeType } from "./type-service";

const COMPLETED_STATUS = new Set(["completed", "complete", "done", "concluded", "concluida", "concluída"]);

function readCompleted(data: Record<string, unknown>): boolean {
  for (const key of ["completed", "isCompleted", "done"]) {
    if (typeof data[key] === "boolean") return data[key];
  }
  if (data.completedAt || data.completed_at) return true;
  return typeof data.status === "string" && COMPLETED_STATUS.has(data.status.toLowerCase());
}

export function normalizeTask(raw: unknown): Task {
  const data = unwrapItem(raw);
  const id = isRecord(data) ? asId(data.id) : null;
  const title = isRecord(data) ? asText(data.title) : null;
  if (!isRecord(data) || id === null || title === null) {
    throw new ApiError("A API retornou uma tarefa inválida.");
  }

  let type: Task["type"] = null;
  try {
    type = isRecord(data.type) ? normalizeType(data.type) : null;
  } catch {
    type = null;
  }

  return {
    id,
    title,
    description: asText(data.description),
    dueDate: asText(data.dueDate ?? data.due_date),
    completed: readCompleted(data),
    type_id: asId(data.type_id ?? data.typeId) ?? type?.id ?? null,
    type,
  };
}

/** O controller do backend lê `duedate` (minúsculo); enviamos também `dueDate`, que é o campo do modelo. */
function toBody(payload: TaskPayload) {
  return payload.dueDate === undefined ? payload : { ...payload, duedate: payload.dueDate };
}

export const taskService = {
  async list(): Promise<Task[]> {
    return unwrapList(await request("/task/list")).map(normalizeTask);
  },

  async get(id: Id): Promise<Task> {
    return normalizeTask(await request(`/task/${idPath(id)}/get`));
  },

  async create(payload: TaskPayload): Promise<void> {
    await request("/task/create", { method: "POST", body: toBody(payload) });
  },

  async update(id: Id, payload: TaskPayload): Promise<void> {
    await request(`/task/${idPath(id)}/update`, { method: "PATCH", body: toBody(payload) });
  },

  async complete(id: Id): Promise<void> {
    // O backend registra esta rota como PUT (e não PATCH, como o uncomplete).
    await request(`/task/${idPath(id)}/complete`, { method: "PUT" });
  },

  async uncomplete(id: Id): Promise<void> {
    await request(`/task/${idPath(id)}/uncomplete`, { method: "PATCH" });
  },

  async remove(id: Id): Promise<void> {
    await request(`/task/${idPath(id)}/destroy`, { method: "DELETE" });
  },
};

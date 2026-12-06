export type Id = number | string;

/** Categoria de tarefa (endpoint `/type`). */
export interface Type {
  id: Id;
  name: string;
  description: string | null;
}

/** Tarefa (endpoint `/task`). */
export interface Task {
  id: Id;
  title: string;
  description: string | null;
  /** Data de vencimento (ISO ou `YYYY-MM-DD`). */
  dueDate: string | null;
  completed: boolean;
  type_id: Id | null;
  /** Categoria embutida na resposta, quando a API a devolve. */
  type: Type | null;
}

export interface TaskPayload {
  title: string;
  description?: string | null;
  dueDate?: string | null;
  type_id: Id;
}

export interface TypePayload {
  name: string;
  description?: string | null;
}

export type TaskStatus = "all" | "pending" | "completed" | "overdue";

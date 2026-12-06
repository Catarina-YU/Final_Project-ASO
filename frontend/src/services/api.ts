import type { Id } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function asId(value: unknown): Id | null {
  return typeof value === "number" || typeof value === "string" ? value : null;
}

export function asText(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

export function getErrorMessage(error: unknown, fallback = "Ocorreu um erro inesperado."): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function extractMessage(data: unknown): string | null {
  if (!isRecord(data)) return null;
  const message = data.message ?? data.error;
  if (typeof message === "string") return message;
  if (Array.isArray(message)) return message.filter((m) => typeof m === "string").join(", ") || null;
  return null;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
}

/** Ponto único de acesso HTTP à API. */
export async function request<T = unknown>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  if (!API_URL) {
    throw new ApiError(
      "URL da API não configurada. Defina NEXT_PUBLIC_API_URL no arquivo .env.local e reinicie o servidor.",
    );
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Não foi possível conectar à API. Verifique se o servidor está em execução.");
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      if (response.ok) throw new ApiError("A API retornou uma resposta inválida.", response.status);
    }
  }

  if (!response.ok) {
    throw new ApiError(extractMessage(data) ?? `Erro na requisição (${response.status}).`, response.status);
  }

  return data as T;
}

/** Aceita lista pura ou embrulhada (`{ data: [...] }`, `{ items: [...] }` etc.). */
export function unwrapList(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (isRecord(data)) {
    for (const key of ["data", "items", "results", "tasks", "types"]) {
      if (Array.isArray(data[key])) return data[key];
    }
  }
  throw new ApiError("A API retornou uma resposta inválida: era esperada uma lista.");
}

export function unwrapItem(data: unknown): unknown {
  return isRecord(data) && isRecord(data.data) ? data.data : data;
}

export function idPath(id: Id): string {
  return encodeURIComponent(String(id));
}

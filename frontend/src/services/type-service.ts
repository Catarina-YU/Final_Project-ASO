import type { Id, Type, TypePayload } from "@/types";
import { ApiError, asId, asText, idPath, isRecord, request, unwrapItem, unwrapList } from "./api";

export function normalizeType(raw: unknown): Type {
  const data = unwrapItem(raw);
  const id = isRecord(data) ? asId(data.id) : null;
  const name = isRecord(data) ? asText(data.name) : null;
  if (!isRecord(data) || id === null || name === null) {
    throw new ApiError("A API retornou uma categoria inválida.");
  }
  return { id, name, description: asText(data.description) };
}

export const typeService = {
  async list(): Promise<Type[]> {
    return unwrapList(await request("/type/list")).map(normalizeType);
  },

  async get(id: Id): Promise<Type> {
    return normalizeType(await request(`/type/${idPath(id)}/get`));
  },

  async create(payload: TypePayload): Promise<void> {
    await request("/type/create", { method: "POST", body: payload });
  },

  async update(id: Id, payload: TypePayload): Promise<void> {
    await request(`/type/${idPath(id)}/update`, { method: "PATCH", body: payload });
  },

  async remove(id: Id): Promise<void> {
    await request(`/type/${idPath(id)}/destroy`, { method: "DELETE" });
  },
};

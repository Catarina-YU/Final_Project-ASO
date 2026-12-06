// Testes de integração da API contra um Postgres real (variáveis DB_* no ambiente).
// Rodar: pnpm test
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import sequelize from "../src/config/index.js";
import app from "../src/server.js";

let server: Server;
let baseUrl: string;

async function api(method: string, path: string, body?: unknown) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let parsed: unknown = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }
  return { status: response.status, body: parsed as any };
}

// O app executa sequelize.sync() ao ser importado, sem aguardar. Chamar sync() de novo aqui
// criaria as tabelas em paralelo (erro "duplicate key" num banco vazio); então só esperamos.
async function waitForTables() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      await sequelize.query('SELECT 1 FROM "type" LIMIT 1');
      await sequelize.query('SELECT 1 FROM "task" LIMIT 1');
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error("As tabelas não foram criadas a tempo");
}

before(async () => {
  await waitForTables();
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  server.close();
  await sequelize.close();
});

describe("GET /api/health", () => {
  it("responde ok quando o banco está acessível", async () => {
    const { status, body } = await api("GET", "/api/health");
    assert.equal(status, 200);
    assert.deepEqual(body, { status: "ok" });
  });
});

describe("categorias (/type)", () => {
  it("cria, lê, atualiza e exclui", async () => {
    const created = await api("POST", "/type/create", { name: "Teste categoria", description: "desc" });
    assert.equal(created.status, 201);
    const id = created.body.id;

    const list = await api("GET", "/type/list");
    assert.equal(list.status, 200);
    assert.ok(list.body.some((type: { id: number }) => type.id === id));

    const updated = await api("PATCH", `/type/${id}/update`, { name: "Teste renomeada" });
    assert.equal(updated.status, 200);
    assert.equal((await api("GET", `/type/${id}/get`)).body.name, "Teste renomeada");

    assert.equal((await api("DELETE", `/type/${id}/destroy`)).status, 204);
    assert.equal((await api("GET", `/type/${id}/get`)).status, 404);
  });

  it("rejeita categoria sem nome", async () => {
    assert.equal((await api("POST", "/type/create", {})).status, 400);
  });

  it("rejeita id inválido", async () => {
    assert.equal((await api("GET", "/type/abc/get")).status, 400);
  });
});

describe("tarefas (/task)", () => {
  it("cria, conclui, reabre, atualiza e exclui", async () => {
    const type = (await api("POST", "/type/create", { name: "Categoria da tarefa" })).body;

    const created = await api("POST", "/task/create", { title: "Tarefa de teste", dueDate: "2026-12-04T12:00:00-03:00", type_id: type.id });
    assert.equal(created.status, 201);
    const id = created.body.id;
    assert.equal(created.body.isCompleted, false);
    assert.ok(created.body.dueDate, "dueDate deve ser gravada");

    const list = await api("GET", "/task/list");
    assert.ok(list.body.some((task: { id: number }) => task.id === id));

    assert.equal((await api("PATCH", `/task/${id}/complete`)).body.isCompleted, true);
    assert.equal((await api("PATCH", `/task/${id}/uncomplete`)).body.isCompleted, false);

    const updated = await api("PATCH", `/task/${id}/update`, { title: "Título novo" });
    assert.equal(updated.body.title, "Título novo");

    assert.equal((await api("DELETE", `/task/${id}/destroy`)).status, 204);
    assert.equal((await api("GET", `/task/${id}/get`)).status, 404);

    await api("DELETE", `/type/${type.id}/destroy`);
  });

  it("retorna 404 ao concluir tarefa inexistente", async () => {
    assert.equal((await api("PATCH", "/task/999999/complete")).status, 404);
  });
});

import test from "node:test";
import assert from "node:assert/strict";
import { criarServidor } from "../src/server.mjs";

async function comServidor(fn) {
  const servidor = criarServidor();
  await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${servidor.address().port}`;
  try { await fn(base); } finally { servidor.close(); }
}
const cab = (tenant, role = "admin") => ({
  "x-tenant": tenant, "x-role": role, "x-actor": "teste", "content-type": "application/json",
});

test("saúde pública e mapa exigem tenant válido", async () => {
  await comServidor(async (base) => {
    assert.equal((await fetch(`${base}/api/saude`)).status, 200);
    assert.equal((await fetch(`${base}/api/mapa`)).status, 401);
    const r = await fetch(`${base}/api/mapa`, { headers: cab("empresa-a") });
    assert.equal(r.status, 200);
    assert.equal((await r.json()).itens.length, 5);
  });
});

test("isolamento multi-tenant: tarefa de A é 404 para B", async () => {
  await comServidor(async (base) => {
    const criada = await fetch(`${base}/api/tarefas`, {
      method: "POST", headers: cab("empresa-a"),
      body: JSON.stringify({ turnoId: "t1", de: "Ana", para: "Eva", prazo: "2026-12-25" }),
    });
    assert.equal(criada.status, 201);
    const tarefa = await criada.json();
    const cruzada = await fetch(`${base}/api/tarefas/${tarefa.id}`, {
      method: "PATCH", headers: cab("empresa-b"), body: JSON.stringify({ status: "concluida" }),
    });
    assert.equal(cruzada.status, 404);
    const listaB = await (await fetch(`${base}/api/tarefas`, { headers: cab("empresa-b") })).json();
    assert.equal(listaB.tarefas.length, 0);
  });
});

test("papel leitor não escreve e duplicada é 409", async () => {
  await comServidor(async (base) => {
    const corpo = JSON.stringify({ turnoId: "t1", de: "Ana", para: "Eva", prazo: "2026-12-25" });
    const leitor = await fetch(`${base}/api/tarefas`, { method: "POST", headers: cab("empresa-a", "leitor"), body: corpo });
    assert.equal(leitor.status, 403);
    assert.equal((await fetch(`${base}/api/tarefas`, { method: "POST", headers: cab("empresa-a"), body: corpo })).status, 201);
    assert.equal((await fetch(`${base}/api/tarefas`, { method: "POST", headers: cab("empresa-a"), body: corpo })).status, 409);
  });
});

test("escala, CSV, troca aprovada, trilha, exportação e purga só admin", async () => {
  await comServidor(async (base) => {
    const escala = await (await fetch(`${base}/api/escala`, { headers: cab("empresa-a") })).json();
    assert.equal(escala.turnos.length, 5);
    assert.ok(escala.furos.some((f) => f.turnoId === "t3"));
    assert.equal(escala.prontidao.percentual, 80);
    const csv = await fetch(`${base}/api/escala?formato=csv`, { headers: cab("empresa-a") });
    assert.match(csv.headers.get("content-type"), /text\/csv/);
    const criada = await (await fetch(`${base}/api/tarefas`, {
      method: "POST", headers: cab("empresa-a"),
      body: JSON.stringify({ turnoId: "t1", de: "Ana", para: "Eva", prazo: "2026-12-25" }),
    })).json();
    const semToques = await fetch(`${base}/api/tarefas/${criada.id}`, {
      method: "PATCH", headers: cab("empresa-a"), body: JSON.stringify({ status: "concluida" }),
    });
    assert.equal(semToques.status, 409);
    const aprovada = await fetch(`${base}/api/tarefas/${criada.id}`, {
      method: "PATCH", headers: cab("empresa-a"),
      body: JSON.stringify({ status: "concluida", confirmacoes: { recebeu: true, gestao: true } }),
    });
    assert.equal(aprovada.status, 200);
    const depois = await (await fetch(`${base}/api/escala`, { headers: cab("empresa-a") })).json();
    assert.equal(depois.turnos.find((t) => t.id === "t1").responsavel, "Eva");
    const trilha = await (await fetch(`${base}/api/trilha`, { headers: cab("empresa-a") })).json();
    assert.ok(trilha.trilha.some((r) => r.acao === "troca.aprovada"));
    const exp = await (await fetch(`${base}/api/exportar`, { headers: cab("empresa-a") })).json();
    assert.equal(exp.itens.length, 5);
    assert.equal((await fetch(`${base}/api/tenant`, { method: "DELETE", headers: cab("empresa-a", "operador") })).status, 403);
    assert.equal((await fetch(`${base}/api/tenant`, { method: "DELETE", headers: cab("empresa-a") })).status, 200);
  });
});

test("entrada hostil: JSON inválido, corpo grande e travessia de caminho", async () => {
  await comServidor(async (base) => {
    const ruim = await fetch(`${base}/api/tarefas`, { method: "POST", headers: cab("empresa-a"), body: "{quebrado" });
    assert.equal(ruim.status, 400);
    const grande = await fetch(`${base}/api/tarefas`, { method: "POST", headers: cab("empresa-a"),
      body: JSON.stringify({ titulo: "x".repeat(70000), prazo: "2027-01-20" }) });
    assert.equal(grande.status, 400);
    const travessia = await fetch(`${base}/..%2fpackage.json`);
    assert.equal(travessia.status, 404);
    const pagina = await fetch(`${base}/`);
    assert.equal(pagina.status, 200);
    assert.match(await pagina.text(), /Plantão Sem Furo/);
    assert.equal(pagina.headers.get("x-frame-options"), "DENY");
  });
});

test("concorrencia otimista: If-Match divergente e 412 sem aplicar", async () => {
  await comServidor(async (base) => {
    const criada = await fetch(`${base}/api/tarefas`, {
      method: "POST", headers: cab("empresa-a"),
      body: JSON.stringify({ turnoId: "t1", de: "Ana", para: "Eva", prazo: "2026-12-25" }),
    });
    assert.equal(criada.status, 201);
    const etag = criada.headers.get("etag");
    assert.match(etag, /^"[0-9a-f]{64}"$/);
    const tarefa = await criada.json();
    const velha = await fetch(`${base}/api/tarefas/${tarefa.id}`, {
      method: "PATCH", headers: { ...cab("empresa-a"), "if-match": '"velha"' },
      body: JSON.stringify({ status: "concluida" }),
    });
    assert.equal(velha.status, 412);
    const lista = await (await fetch(`${base}/api/tarefas`, { headers: cab("empresa-a") })).json();
    assert.equal(lista.tarefas[0].status, "aberta");
    const boa = await fetch(`${base}/api/tarefas/${tarefa.id}`, {
      method: "PATCH", headers: { ...cab("empresa-a"), "if-match": etag },
      body: JSON.stringify({ status: "em-andamento" }),
    });
    assert.equal(boa.status, 200);
    assert.notEqual(boa.headers.get("etag"), etag);
    const removerVelha = await fetch(`${base}/api/tarefas/${tarefa.id}`, {
      method: "DELETE", headers: { ...cab("empresa-a"), "if-match": etag },
    });
    assert.equal(removerVelha.status, 412);
  });
});

test("engano de cache: sufixo estatico em rota autenticada nao vaza nem cacheia", async () => {
  await comServidor(async (base) => {
    const criada = await fetch(`${base}/api/tarefas`, {
      method: "POST", headers: cab("empresa-a"),
      body: JSON.stringify({ turnoId: "t1", de: "Ana", para: "Eva", prazo: "2026-12-25" }),
    });
    assert.equal(criada.status, 201);
    assert.equal(criada.headers.get("cache-control"), "no-store");
    for (const caminho of ["/api/tarefas.css", "/api/exportar.css", "/api/tarefas/extra.css"]) {
      const r = await fetch(`${base}${caminho}`, { headers: cab("empresa-a") });
      assert.equal(r.status, 404, caminho);
      assert.equal(r.headers.get("cache-control"), "no-store", caminho);
      assert.ok(!(await r.text()).includes("Dado do tenant"), caminho);
    }
    const lista = await fetch(`${base}/api/tarefas`, { headers: cab("empresa-a") });
    assert.equal(lista.headers.get("cache-control"), "no-store");
  });
});

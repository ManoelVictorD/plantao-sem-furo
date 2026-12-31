// Regressao CLS: titulo, aviso e estrutura nascem no HTML; o JS so
// preenche dados, sem empurrar a fonte apos a primeira pintura.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");

test("aviso e fonte pre-renderizados", () => {
  assert.ok(html.includes("<strong>Demonstração com nomes fictícios.</strong>"));
  assert.ok(html.includes('id="fonte-texto"'));
  assert.ok(html.includes('id="alertas-furo" aria-live="polite"'));
});

test("estrutura do quadro presente antes do JS", () => {
  for (const id of ["resumo", "turnos-corpo", "form-turno", "form-troca", "trocas", "trilha"]) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
  assert.ok(html.indexOf('id="resumo"') < html.indexOf('class="fonte"'));
  assert.ok(main.includes('$("turno-funcao")'));
  assert.ok(main.includes("replaceChildren()"));
});

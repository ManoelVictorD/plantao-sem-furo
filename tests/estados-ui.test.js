// Estados da interface do Plantao Sem Furo: carregando inicial no
// HTML servido, vazio de trocas e trilha, erro com recuperacao.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");

test("carregando nasce no HTML com status ocupado e o JS encerra", () => {
  assert.match(html, /id="fonte-texto" class="carregando" role="status" aria-busy="true"/);
  assert.match(html, /Carregando a conferencia de cobertura/);
  assert.match(main, /classList\.remove\("carregando"\)/);
  assert.match(main, /removeAttribute\("aria-busy"\)/);
  assert.match(css, /\.carregando\{/);
});

test("vazio e erro tem texto proprio e caminho de recuperacao", () => {
  assert.match(main, /Nenhuma troca pedida/);
  assert.match(main, /Nenhum registro ainda/);
  assert.match(html, /id="erro" class="erro" role="alert" hidden/);
  assert.match(main, /Confira título, função, data e horários do turno/);
  assert.match(main, /O turno não mudou/);
});

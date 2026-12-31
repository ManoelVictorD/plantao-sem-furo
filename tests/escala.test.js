import test from "node:test";
import assert from "node:assert/strict";
import {
  DESCANSO_MINIMO_HORAS, FONTE, FUNCOES, TURNOS_SEMENTE, alertas, aprovarTroca,
  deduplicarTrocas, descansoOk, diasEntre, exportarCsv, formatarData, furos,
  hashTexto, prontidao, registrarEvento, urgencia, validarTroca, validarTurno,
  verificarTrilha,
} from "../src/lib/escala.js";

test("fonte e semente: dor declarada, furo visivel, funcoes fechadas", () => {
  assert.match(FONTE.dor, /troca combinada em mensagem/);
  assert.equal(DESCANSO_MINIMO_HORAS, 11);
  assert.equal(TURNOS_SEMENTE.length, 5);
  assert.ok(FUNCOES.length >= 6);
  const lista = furos(TURNOS_SEMENTE);
  assert.ok(lista.some((f) => f.turnoId === "t3" && /sem responsável/.test(f.motivo)));
  assert.ok(lista.some((f) => /abaixo do mínimo 2/.test(f.motivo)));
});

test("troca so aprova com dois toques e descanso", () => {
  const troca = { turnoId: "t1", de: "Ana", para: "Eva" };
  assert.equal(aprovarTroca(TURNOS_SEMENTE, troca, { recebeu: true }).erro, "aguardando_dois_toques");
  assert.equal(aprovarTroca(TURNOS_SEMENTE, troca, {}).ok, false);
  const ok = aprovarTroca(TURNOS_SEMENTE, troca, { recebeu: true, gestao: true });
  assert.equal(ok.ok, true);
  assert.equal(ok.turno.responsavel, "Eva");
  assert.equal(aprovarTroca(TURNOS_SEMENTE, { turnoId: "x", de: "Ana", para: "Eva" },
    { recebeu: true, gestao: true }).erro, "turno_nao_encontrado");
  assert.equal(aprovarTroca(TURNOS_SEMENTE, { turnoId: "t1", de: "Outra", para: "Eva" },
    { recebeu: true, gestao: true }).erro, "responsavel_divergente");
  const ocupada = [...TURNOS_SEMENTE,
    { id: "tx", titulo: "Outro", funcao: "recepcao", data: "2026-12-24", inicio: "19:00", fim: "07:00", responsavel: "Eva", minimo: 1 }];
  assert.equal(aprovarTroca(ocupada, troca, { recebeu: true, gestao: true }).erro,
    "descanso_minimo_violado");
});

test("descanso minimo, sobreposicao e virada de noite", () => {
  const base = [{ id: "a", responsavel: "Eva", data: "2026-12-25", inicio: "07:00", fim: "19:00" }];
  assert.equal(descansoOk(base, "Eva", { id: "b", data: "2026-12-26", inicio: "07:00", fim: "19:00" }), true);
  assert.equal(descansoOk(base, "Eva", { id: "b", data: "2026-12-26", inicio: "05:00", fim: "17:00" }), false);
  assert.equal(descansoOk(base, "Eva", { id: "b", data: "2026-12-25", inicio: "18:00", fim: "23:00" }), false);
  assert.equal(descansoOk(base, "Outra", { id: "b", data: "2026-12-25", inicio: "18:00", fim: "23:00" }), true);
});

test("validacao fechada de turno e troca", () => {
  const turno = validarTurno({ titulo: " Recepção ", funcao: "recepcao", data: "2026-12-31",
    inicio: "07:00", fim: "19:00", responsavel: " Ana ", minimo: 2 });
  assert.equal(turno.titulo, "Recepção");
  assert.equal(turno.responsavel, "Ana");
  assert.equal(validarTurno({ titulo: "X", funcao: "recepcao", data: "2026-12-31",
    inicio: "07:00", fim: "19:00" }).responsavel, null);
  for (const ruim of [null, {}, { titulo: "X", funcao: "inventada", data: "2026-12-31", inicio: "07:00", fim: "19:00" },
    { titulo: "X", funcao: "recepcao", data: "31/12/2026", inicio: "07:00", fim: "19:00" },
    { titulo: "X", funcao: "recepcao", data: "2026-12-31", inicio: "25:00", fim: "19:00" }]) {
    assert.throws(() => validarTurno(ruim), /turno_invalido/);
  }
  assert.match(validarTroca({ turnoId: "t1", de: "Ana", para: "Eva" }).titulo, /Ana para Eva/);
  assert.throws(() => validarTroca({ turnoId: "t1", de: "Ana", para: "Ana" }), /troca_invalida/);
  assert.throws(() => validarTroca(null), /troca_invalida/);
});

test("prontidao, alertas, deduplicacao e datas", () => {
  const p = prontidao(TURNOS_SEMENTE, [{ status: "aberta" }, { status: "concluida" }]);
  assert.equal(p.total, 5);
  assert.equal(p.cobertos, 4);
  assert.equal(p.percentual, 80);
  assert.equal(p.trocasPendentes, 1);
  assert.equal(prontidao([], []).percentual, 100);
  assert.equal(diasEntre("2026-12-31", "2027-01-01"), 1);
  assert.equal(diasEntre("x", "2027-01-01"), null);
  assert.equal(urgencia("2026-12-31", "2026-12-31"), "hoje");
  assert.equal(urgencia("2027-01-02", "2026-12-31"), "urgente");
  assert.equal(urgencia("2026-12-30", "2026-12-31"), "passou");
  assert.equal(urgencia("2027-02-01", "2026-12-31"), "programado");
  assert.equal(urgencia("x", "2026-12-31"), "sem-data");
  const lista = alertas([
    { id: "1", titulo: "A", prazo: "2026-12-31", status: "aberta" },
    { id: "2", titulo: "B", prazo: "2027-03-01", status: "aberta" },
    { id: "3", titulo: "C", prazo: "2026-12-31", status: "concluida" },
  ], "2026-12-31");
  assert.deepEqual(lista.map((a) => a.id), ["1"]);
  assert.equal(deduplicarTrocas([
    { turnoId: "t1", de: "Ana", para: "Eva" }, { turnoId: "t1", de: "Ana", para: "Eva" },
  ]).length, 1);
  assert.equal(formatarData("2026-12-31"), "31/12/2026");
  assert.equal(formatarData("x"), "");
});

test("trilha encadeada e csv sem injecao de formula", () => {
  let trilha = registrarEvento([], { acao: "troca.pedida", detalhe: "Ana para Eva" });
  trilha = registrarEvento(trilha, { acao: "troca.aprovada", detalhe: "dois toques" });
  assert.equal(verificarTrilha(trilha), true);
  assert.equal(verificarTrilha([{ ...trilha[0], detalhe: "adulterado" }, trilha[1]]), false);
  assert.equal(hashTexto("plantao"), hashTexto("plantao"));
  const csv = exportarCsv([{ titulo: "=formula", funcao: "recepcao", data: "2026-12-31",
    inicio: "07:00", fim: "19:00", responsavel: null, minimo: 1 }]);
  assert.match(csv, /"'=formula"/);
  assert.match(csv, /FURO/);
});

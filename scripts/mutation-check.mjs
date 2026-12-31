// Mutacao dirigida: cada invariante abaixo mata um mutante conhecido do dominio.
import { TURNOS_SEMENTE, aprovarTroca, descansoOk, furos, urgencia } from "../src/lib/escala.js";
const casos = [
  ["troca sem dois toques aprova",
    aprovarTroca(TURNOS_SEMENTE, { turnoId: "t1", de: "Ana", para: "Eva" },
      { recebeu: true, gestao: false }).ok === false],
  ["troca com dois toques e descanso nao aprova",
    aprovarTroca(TURNOS_SEMENTE, { turnoId: "t1", de: "Ana", para: "Eva" },
      { recebeu: true, gestao: true }).ok === true],
  ["furo sem responsavel some", furos(TURNOS_SEMENTE).some((f) => f.turnoId === "t3")],
  ["descanso curto passa",
    descansoOk([{ id: "a", responsavel: "Eva", data: "2026-12-25", inicio: "07:00", fim: "19:00" }],
      "Eva", { id: "b", data: "2026-12-26", inicio: "05:00", fim: "17:00" }) === false],
  ["urgencia hoje vira programado", urgencia("2026-12-31", "2026-12-31") === "hoje"],
  ["responsavel divergente troca",
    aprovarTroca(TURNOS_SEMENTE, { turnoId: "t1", de: "Outra", para: "Eva" },
      { recebeu: true, gestao: true }).ok === false],
];
const thresholds = { break: 100 };
let mortos = 0;
for (const [nome, ok] of casos) { console.log(`${ok ? "MORTO" : "VIVO"}: ${nome}`); if (ok) mortos += 1; }
console.log(`mutacao dirigida: ${mortos}/${casos.length} mortos (break 100%)`);
if ((mortos / casos.length) * 100 < thresholds.break) process.exit(1);

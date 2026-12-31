import { FUNCOES, TURNOS_SEMENTE, aprovarTroca, furos, validarTroca, validarTurno } from "../src/lib/escala.js";
let semente = 20261226;
const rnd = () => (semente = (semente * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 4000; i += 1) {
  const turno = TURNOS_SEMENTE[Math.floor(rnd() * TURNOS_SEMENTE.length)];
  const troca = { turnoId: turno.id, de: turno.responsavel ?? "Ana", para: `Pessoa ${i}` };
  const semToques = aprovarTroca(TURNOS_SEMENTE, troca, { recebeu: rnd() > 0.5, gestao: false });
  if (semToques.ok) throw new Error("troca aprovou sem os dois toques");
  const lista = furos(TURNOS_SEMENTE);
  if (!lista.some((f) => f.turnoId === "t3")) throw new Error("furo-semente sumiu");
  try {
    validarTurno({ titulo: "x".repeat(Math.floor(rnd() * 200)), funcao: FUNCOES[0].id,
      data: "2026-12-31", inicio: "07:00", fim: "19:00" });
  } catch { /* esperado quando titulo vazio */ }
  try { validarTroca({ turnoId: "t1", de: "Ana", para: "Ana" }); throw new Error("troca para si"); }
  catch (e) { if (e.message === "troca para si") throw e; }
}
console.log("fuzz OK: 4000 casos, invariantes mantidas");

// Typecheck de contratos (sem dependencia nova): confere em tempo de
// execucao os tipos publicos do dominio e do servidor.
import * as dominio from "../src/lib/escala.js";
import * as servidor from "../src/server.mjs";
const funcoes = ["alertas", "aprovarTroca", "descansoOk", "exportarCsv", "formatarData",
  "furos", "prontidao", "registrarEvento", "urgencia", "validarTroca", "validarTurno"];
const problemas = [];
for (const nome of funcoes) {
  if (typeof dominio[nome] !== "function") problemas.push(`dominio.${nome} nao e funcao`);
}
for (const nome of ["criarEstado", "criarServidor"]) {
  if (typeof servidor[nome] !== "function") problemas.push(`servidor.${nome} nao e funcao`);
}
if (!Array.isArray(dominio.TURNOS_SEMENTE) || dominio.TURNOS_SEMENTE.length !== 5) {
  problemas.push("TURNOS_SEMENTE nao tem os 5 turnos");
}
if (!Array.isArray(dominio.FUNCOES) || !dominio.FUNCOES.length) problemas.push("FUNCOES vazio");
if (dominio.DESCANSO_MINIMO_HORAS !== 11) problemas.push("descanso minimo nao e 11");
if (typeof dominio.FONTE?.registradoEm !== "string") problemas.push("FONTE.registradoEm nao e texto");
const estado = servidor.criarEstado();
if (!(estado.tenants instanceof Map)) problemas.push("criarEstado().tenants nao e Map");
if (problemas.length) { console.error(problemas.join("\n")); process.exit(1); }
console.log(`typecheck OK: ${funcoes.length + 2} funcoes e 3 contratos de dados conferidos`);

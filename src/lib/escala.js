// Plantão Sem Furo: regras puras de escala, sem rede nem DOM.
// Dor: escala de Natal e Réveillon em PME de serviço essencial fura
// por troca combinada em mensagem, sem registro nem cobertura
// (análise de mercado de 24/12/2026). Aqui troca só vale aprovada em
// dois toques, com descanso mínimo, alerta de furo e registro de quem
// confirmou.

export const FONTE = Object.freeze({
  dor: "Escala de fim de ano em PME de serviço essencial fura por troca combinada em mensagem sem registro nem cobertura",
  registradoEm: "2026-12-31",
  validadeAte: "2027-03-31",
  fontes: "Análise de mercado de 24/12/2026, lote de 26/12/2026",
  aviso:
    "Escala de demonstração com nomes fictícios. Confira a convenção coletiva e a regra trabalhista do seu setor antes de fechar o plantão; esta ferramenta organiza cobertura, não substitui o jurídico.",
});

export const FUNCOES = Object.freeze([
  { id: "recepcao", rotulo: "Recepção" },
  { id: "enfermagem", rotulo: "Enfermagem" },
  { id: "motorista", rotulo: "Motorista" },
  { id: "cozinha", rotulo: "Cozinha" },
  { id: "limpeza", rotulo: "Limpeza" },
  { id: "suporte", rotulo: "Suporte técnico" },
]);

export const DESCANSO_MINIMO_HORAS = 11;

// Turnos-semente do feriado: função, dia, início, fim e responsável.
export const TURNOS_SEMENTE = Object.freeze([
  { id: "t1", titulo: "Recepção manhã de Natal", funcao: "recepcao", data: "2026-12-25", inicio: "07:00", fim: "19:00", responsavel: "Ana", minimo: 1 },
  { id: "t2", titulo: "Enfermagem noite de Natal", funcao: "enfermagem", data: "2026-12-25", inicio: "19:00", fim: "07:00", responsavel: "Bruno", minimo: 2 },
  { id: "t3", titulo: "Motorista manhã de Réveillon", funcao: "motorista", data: "2026-12-31", inicio: "07:00", fim: "19:00", responsavel: null, minimo: 1 },
  { id: "t4", titulo: "Cozinha noite de Réveillon", funcao: "cozinha", data: "2026-12-31", inicio: "18:00", fim: "02:00", responsavel: "Carla", minimo: 1 },
  { id: "t5", titulo: "Suporte plantão de Ano Novo", funcao: "suporte", data: "2027-01-01", inicio: "08:00", fim: "20:00", responsavel: "Diego", minimo: 1 },
]);

export function diasEntre(deISO, ateISO) {
  const de = Date.parse(`${deISO}T00:00:00Z`);
  const ate = Date.parse(`${ateISO}T00:00:00Z`);
  if (Number.isNaN(de) || Number.isNaN(ate)) return null;
  return Math.round((ate - de) / 86400000);
}

export function urgencia(dataISO, hojeISO) {
  const dias = diasEntre(hojeISO, dataISO);
  if (dias === null) return "sem-data";
  if (dias < 0) return "passou";
  if (dias === 0) return "hoje";
  if (dias <= 2) return "urgente";
  return "programado";
}

function texto(valor, max) {
  return typeof valor === "string" ? valor.trim().slice(0, max) : "";
}

function horaValida(h) {
  return typeof h === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(h);
}

export function validarTurno(bruto) {
  if (!bruto || typeof bruto !== "object") throw new TypeError("turno_invalido");
  const titulo = texto(bruto.titulo, 90);
  const funcao = FUNCOES.some((f) => f.id === bruto.funcao) ? bruto.funcao : null;
  const data = typeof bruto.data === "string" && /^\d{4}-\d{2}-\d{2}$/.test(bruto.data) ? bruto.data : null;
  if (!titulo || !funcao || !data || !horaValida(bruto.inicio) || !horaValida(bruto.fim)) {
    throw new TypeError("turno_invalido");
  }
  const minimo = Number.isInteger(bruto.minimo) && bruto.minimo >= 1 && bruto.minimo <= 20 ? bruto.minimo : 1;
  return {
    titulo, funcao, data, inicio: bruto.inicio, fim: bruto.fim,
    responsavel: texto(bruto.responsavel, 80) || null, minimo,
  };
}

export function validarTroca(bruto) {
  if (!bruto || typeof bruto !== "object") throw new TypeError("troca_invalida");
  const turnoId = texto(bruto.turnoId, 60);
  const de = texto(bruto.de, 80);
  const para = texto(bruto.para, 80);
  if (!turnoId || !de || !para || de === para) throw new TypeError("troca_invalida");
  return { turnoId, titulo: `Troca ${de} para ${para}`, de, para, prazo: texto(bruto.prazo, 10) || null };
}

// Furos: turno sem responsável ou abaixo do mínimo da função no dia.
export function furos(turnos) {
  const lista = [];
  for (const turno of turnos) {
    if (!turno.responsavel) {
      lista.push({ turnoId: turno.id, titulo: turno.titulo, funcao: turno.funcao, data: turno.data, motivo: "sem responsável confirmado" });
    }
  }
  const porFuncaoDia = new Map();
  for (const turno of turnos) {
    const chave = `${turno.funcao}|${turno.data}`;
    const atual = porFuncaoDia.get(chave) ?? { total: 0, minimo: turno.minimo ?? 1, turno };
    if (turno.responsavel) atual.total += 1;
    atual.minimo = Math.max(atual.minimo, turno.minimo ?? 1);
    porFuncaoDia.set(chave, atual);
  }
  for (const { total, minimo, turno } of porFuncaoDia.values()) {
    if (total > 0 && total < minimo) {
      lista.push({ turnoId: turno.id, titulo: turno.titulo, funcao: turno.funcao, data: turno.data, motivo: `cobertura ${total} abaixo do mínimo ${minimo}` });
    }
  }
  return lista;
}

function minutos(hora) {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

// Descanso entre o fim de um turno e o início do próximo da pessoa.
export function descansoOk(turnos, pessoa, novoTurno) {
  const inicioNovo = Date.parse(`${novoTurno.data}T${novoTurno.inicio}:00Z`);
  for (const turno of turnos) {
    if (turno.responsavel !== pessoa || turno.id === novoTurno.id) continue;
    let fim = Date.parse(`${turno.data}T${turno.fim}:00Z`);
    if (minutos(turno.fim) <= minutos(turno.inicio)) fim += 86400000;
    const horas = (inicioNovo - fim) / 3600000;
    if (horas >= 0 && horas < DESCANSO_MINIMO_HORAS) return false;
    const inicio = Date.parse(`${turno.data}T${turno.inicio}:00Z`);
    let fimNovo = Date.parse(`${novoTurno.data}T${novoTurno.fim}:00Z`);
    if (minutos(novoTurno.fim) <= minutos(novoTurno.inicio)) fimNovo += 86400000;
    const horasDepois = (inicio - fimNovo) / 3600000;
    if (horasDepois >= 0 && horasDepois < DESCANSO_MINIMO_HORAS) return false;
    if (inicioNovo < fim && fimNovo > inicio) return false;
  }
  return true;
}

// Troca aprovada em dois toques: quem recebe confirma e a gestão
// aprova. Sem os dois, o turno não muda de responsável.
export function aprovarTroca(turnos, troca, confirmacoes) {
  const turno = turnos.find((t) => t.id === troca.turnoId);
  if (!turno) return { ok: false, erro: "turno_nao_encontrado" };
  if (turno.responsavel !== troca.de) return { ok: false, erro: "responsavel_divergente" };
  if (!confirmacoes?.recebeu || !confirmacoes?.gestao) {
    return { ok: false, erro: "aguardando_dois_toques" };
  }
  if (!descansoOk(turnos, troca.para, turno)) {
    return { ok: false, erro: "descanso_minimo_violado" };
  }
  return { ok: true, turno: { ...turno, responsavel: troca.para } };
}

export function alertas(trocas, hojeISO) {
  return trocas
    .filter((t) => t.status !== "concluida")
    .map((t) => ({ id: t.id, titulo: t.titulo, urgencia: urgencia(t.prazo ?? hojeISO, hojeISO) }))
    .filter((a) => a.urgencia === "hoje" || a.urgencia === "urgente" || a.urgencia === "passou");
}

export function prontidao(turnos, trocas) {
  const total = turnos.length;
  const cobertos = turnos.filter((t) => t.responsavel).length;
  const listaFuros = furos(turnos);
  return {
    total, cobertos, furos: listaFuros.length,
    percentual: total === 0 ? 100 : Math.round((cobertos / total) * 100),
    trocasPendentes: trocas.filter((t) => t.status !== "concluida").length,
  };
}

export function deduplicarTrocas(trocas) {
  const vistas = new Set();
  return trocas.filter((t) => {
    const chave = `${t.turnoId}|${t.de}|${t.para}`;
    if (vistas.has(chave)) return false;
    vistas.add(chave);
    return true;
  });
}

export function hashTexto(textoEntrada) {
  let hash = 5381;
  for (let i = 0; i < textoEntrada.length; i += 1) {
    hash = ((hash << 5) + hash + textoEntrada.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

export function registrarEvento(trilha, evento) {
  const anterior = trilha.length ? trilha[trilha.length - 1].hash : "inicio";
  const registro = { seq: trilha.length + 1, anterior, ...evento };
  registro.hash = hashTexto(JSON.stringify(registro));
  return [...trilha, registro];
}

export function verificarTrilha(trilha) {
  let anterior = "inicio";
  for (const registro of trilha) {
    if (registro.anterior !== anterior) return false;
    const { hash, ...resto } = registro;
    if (hashTexto(JSON.stringify(resto)) !== hash) return false;
    anterior = hash;
  }
  return true;
}

function csvCelula(valor) {
  const textoCelula = String(valor ?? "");
  const seguro = /^[=+\-@]/.test(textoCelula) ? `'${textoCelula}` : textoCelula;
  return `"${seguro.replaceAll('"', '""')}"`;
}

export function exportarCsv(turnos) {
  const linhas = [["titulo", "funcao", "data", "inicio", "fim", "responsavel", "minimo"].join(",")];
  for (const t of turnos) {
    linhas.push([t.titulo, t.funcao, t.data, t.inicio, t.fim, t.responsavel ?? "FURO", t.minimo ?? 1].map(csvCelula).join(","));
  }
  return linhas.join("\n") + "\n";
}

export function formatarData(iso) {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  return iso.split("-").reverse().join("/");
}

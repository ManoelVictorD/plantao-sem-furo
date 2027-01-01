import {
  FONTE,
  FUNCOES,
  TURNOS_SEMENTE,
  alertas,
  aprovarTroca,
  exportarCsv,
  formatarData,
  furos,
  prontidao,
  registrarEvento,
  validarTroca,
  validarTurno,
} from "./lib/escala.js";

const $ = (id) => document.getElementById(id);
const hoje = new Date().toISOString().slice(0, 10);
let turnos = TURNOS_SEMENTE.map((t) => ({ ...t }));
let trocas = [];
let trilha = [];

function el(tag, texto, classe) {
  const node = document.createElement(tag);
  if (texto !== undefined) node.textContent = texto;
  if (classe) node.className = classe;
  return node;
}

function registrar(acao, detalhe) {
  trilha = registrarEvento(trilha, {
    em: new Date().toISOString(), ator: "demonstração", acao, detalhe,
  });
  renderTrilha();
}

function rotuloFuncao(id) {
  return FUNCOES.find((f) => f.id === id)?.rotulo ?? id;
}

function renderResumo() {
  const p = prontidao(turnos, trocas);
  const caixa = $("resumo");
  caixa.replaceChildren();
  const cartoes = [
    ["Turnos no feriado", String(p.total), "Natal, Réveillon e Ano Novo"],
    ["Cobertos", `${p.cobertos} (${p.percentual}%)`, "com responsável confirmado"],
    ["Furos", String(p.furos), p.furos ? "precisa de cobertura agora" : "nenhum furo aberto"],
    ["Trocas pendentes", String(p.trocasPendentes), "aguardando os dois toques"],
  ];
  for (const [titulo, valor, nota] of cartoes) {
    const cartao = el("article", undefined, "cartao-kpi");
    cartao.append(el("h3", titulo), el("strong", valor), el("small", nota));
    caixa.append(cartao);
  }
  $("fonte-texto").classList.remove("carregando");
  $("fonte-texto").removeAttribute("aria-busy");
  $("fonte-texto").textContent =
    `${FONTE.dor}. Fontes: ${FONTE.fontes}. Registrado em ${formatarData(FONTE.registradoEm)}, ` +
    `válido para revisão até ${formatarData(FONTE.validadeAte)}. ${FONTE.aviso}`;
  const caixaAlertas = $("alertas-furo");
  caixaAlertas.replaceChildren();
  const lista = furos(turnos);
  if (!lista.length) {
    caixaAlertas.append(el("p", "Nenhum furo: todo turno tem responsável e cobertura mínima.", "alerta ok"));
  }
  for (const furo of lista) {
    caixaAlertas.append(el("p",
      `Furo em ${formatarData(furo.data)}: ${furo.titulo} (${rotuloFuncao(furo.funcao)}), ${furo.motivo}.`,
      "alerta"));
  }
  const urgentes = alertas(trocas, hoje);
  for (const a of urgentes) {
    caixaAlertas.append(el("p", `Troca ${a.urgencia}: ${a.titulo}.`, "alerta"));
  }
}

function renderTurnos() {
  const corpo = $("turnos-corpo");
  corpo.replaceChildren();
  for (const turno of turnos) {
    const linha = el("tr", undefined, turno.responsavel ? "" : "linha-furo");
    linha.append(
      el("td", turno.titulo),
      el("td", rotuloFuncao(turno.funcao)),
      el("td", formatarData(turno.data)),
      el("td", `${turno.inicio} às ${turno.fim}`),
      el("td", turno.responsavel ?? "FURO"),
      el("td", String(turno.minimo ?? 1)),
    );
    corpo.append(linha);
  }
  const seletor = $("troca-turno");
  seletor.replaceChildren();
  for (const turno of turnos.filter((t) => t.responsavel)) {
    const opcao = el("option", `${turno.titulo} (${turno.responsavel})`);
    opcao.value = turno.id;
    seletor.append(opcao);
  }
}

function renderTrocas() {
  const lista = $("trocas");
  lista.replaceChildren();
  if (!trocas.length) {
    lista.append(el("li", "Nenhuma troca pedida. Troca combinada em mensagem não vale: peça aqui.", "vazio"));
    return;
  }
  for (const troca of trocas) {
    const item = el("li", undefined, "troca");
    item.append(el("strong", troca.titulo), el("span", ` status: ${troca.status}`));
    if (troca.status !== "concluida") {
      const botao = el("button", "Confirmar os dois toques e aprovar");
      botao.type = "button";
      botao.addEventListener("click", () => {
        const resultado = aprovarTroca(turnos, troca, { recebeu: true, gestao: true });
        if (!resultado.ok) {
          $("erro").textContent = `Troca recusada: ${resultado.erro}. O turno não mudou.`;
          $("erro").hidden = false;
          return;
        }
        turnos = turnos.map((t) => (t.id === resultado.turno.id ? resultado.turno : t));
        troca.status = "concluida";
        registrar("troca.aprovada", `${troca.de} para ${troca.para}`);
        desenhar();
      });
      item.append(botao);
    }
    lista.append(item);
  }
}

function renderTrilha() {
  const lista = $("trilha");
  lista.replaceChildren();
  if (!trilha.length) {
    lista.append(el("li", "Nenhum registro ainda. Toda troca aprovada entra aqui com quem confirmou.", "vazio"));
    return;
  }
  for (const registro of trilha) {
    lista.append(el("li", `#${registro.seq} ${registro.acao}: ${registro.detalhe} (${registro.ator})`));
  }
}

function baixar(nome, conteudo, tipo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  link.click();
  URL.revokeObjectURL(url);
}

function desenhar() {
  renderResumo();
  renderTurnos();
  renderTrocas();
  renderTrilha();
}

function iniciar() {
  const seletorFuncao = $("turno-funcao");
  for (const funcao of FUNCOES) {
    const opcao = el("option", funcao.rotulo);
    opcao.value = funcao.id;
    seletorFuncao.append(opcao);
  }
  desenhar();
  for (const caixa of document.querySelectorAll("[data-reserva]")) caixa.removeAttribute("data-reserva");
  $("form-turno").addEventListener("submit", (ev) => {
    ev.preventDefault();
    try {
      const turno = validarTurno({
        titulo: $("turno-titulo").value,
        funcao: $("turno-funcao").value,
        data: $("turno-data").value,
        inicio: $("turno-inicio").value,
        fim: $("turno-fim").value,
        responsavel: $("turno-responsavel").value,
        minimo: Number($("turno-minimo").value),
      });
      turnos = [...turnos, { id: `t${turnos.length + 1}-${Date.now()}`, ...turno }];
      registrar("turno.criado", turno.titulo);
      $("erro").hidden = true;
      desenhar();
    } catch {
      $("erro").textContent = "Confira título, função, data e horários do turno.";
      $("erro").hidden = false;
    }
  });
  $("form-troca").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const turno = turnos.find((t) => t.id === $("troca-turno").value);
    try {
      const troca = validarTroca({
        turnoId: turno?.id,
        de: turno?.responsavel,
        para: $("troca-para").value,
        prazo: turno?.data,
      });
      trocas = [...trocas, { id: `troca-${trocas.length + 1}`, ...troca, status: "aberta" }];
      registrar("troca.pedida", troca.titulo);
      $("erro").hidden = true;
      desenhar();
    } catch {
      $("erro").textContent = "Confira o turno e quem recebe a troca.";
      $("erro").hidden = false;
    }
  });
  $("exportar-csv").addEventListener("click", () => {
    baixar("plantao-sem-furo-escala.csv", exportarCsv(turnos), "text/csv;charset=utf-8");
  });
  $("exportar-json").addEventListener("click", () => {
    baixar("plantao-sem-furo.json", JSON.stringify({ turnos, trocas, trilha }, null, 2), "application/json");
  });
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("public/sw.js").catch(() => {});
  }
}

iniciar();

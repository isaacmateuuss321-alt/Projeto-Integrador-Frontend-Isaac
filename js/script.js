/* ==========================================================================
   First Step — Funções, DOM e Eventos Interativos (Aulas 11 e 12)
   Padrão Aula 11: processar -> classificar -> mostrar
   Padrão Aula 12: evento -> atualiza os dados -> redesenha
   ========================================================================== */

// ==========================================================================
// PARTE 1: Análise Técnica Estática (Aula 11)
// ==========================================================================

const listaTenisAvaliados = [
  { nome: "Pegasus 42", marca: "Nike", amortecimento: 8.2, pesoGramas: 275, preco: 899.90 },
  { nome: "Wave Neo Pryzma", marca: "Mizuno", amortecimento: 9.2, pesoGramas: 265, preco: 1199.90 },
  { nome: "Adizero SL2", marca: "Adidas", amortecimento: 7.8, pesoGramas: 242, preco: 799.90 },
  { nome: "Gel-Nimbus 27", marca: "Asics", amortecimento: 9.5, pesoGramas: 305, preco: 1299.90 },
  { nome: "Vomero 18", marca: "Nike", amortecimento: 9.1, pesoGramas: 285, preco: 1099.90 },
  { nome: "Novablast 5", marca: "Asics", amortecimento: 8.9, pesoGramas: 255, preco: 999.90 }
];

function criarCalculadorScore(pesoLeveza = 0.35) {
  return function calcularScoreTecnico(tenis, fatorAmortecimento = 0.65) {
    const notaLeveza = Math.max(0, 10 - (tenis.pesoGramas - 220) / 12);
    const score = tenis.amortecimento * fatorAmortecimento + notaLeveza * pesoLeveza;
    return Number(score.toFixed(2));
  };
}

const calcularScorePadrao = criarCalculadorScore(0.35);

function classificarFaixaPerformance(score) {
  if (score >= 8.4) {
    return { rotulo: "Elite / Alta Performance", classeCss: "faixa-elite" };
  } else if (score >= 7.6) {
    return { rotulo: "Intermediário Equilibrado", classeCss: "faixa-intermediario" };
  } else {
    return { rotulo: "Entrada / Treino Leve", classeCss: "faixa-entrada" };
  }
}

const tenisProcessados = listaTenisAvaliados.map((tenis) => {
  const score = calcularScorePadrao(tenis);
  const classificacao = classificarFaixaPerformance(score);
  return {
    ...tenis,
    score,
    rotulo: classificacao.rotulo,
    classeCss: classificacao.classeCss
  };
});

const modelosElite = tenisProcessados.filter(
  (item) => item.classeCss === "faixa-elite"
);

const totaisGerais = tenisProcessados.reduce(
  (acumulador, item) => ({
    somaScores: acumulador.somaScores + item.score,
    somaPrecos: acumulador.somaPrecos + item.preco
  }),
  { somaScores: 0, somaPrecos: 0 }
);

const mediaScoreGeral = (totaisGerais.somaScores / tenisProcessados.length).toFixed(2);
const precoMedioGeral = (totaisGerais.somaPrecos / tenisProcessados.length).toFixed(2);

const agrupadoPorMarca = tenisProcessados.reduce((grupos, item) => {
  if (!grupos[item.marca]) {
    grupos[item.marca] = [];
  }
  grupos[item.marca].push(item);
  return grupos;
}, {});

function montarCardResultado(item) {
  const card = document.createElement("article");
  card.classList.add("item-resultado", item.classeCss);

  const titulo = document.createElement("h3");
  titulo.textContent = `${item.marca} ${item.nome}`;

  const detalheTecnico = document.createElement("p");
  detalheTecnico.textContent = `Amortecimento: ${item.amortecimento}/10 | Peso: ${item.pesoGramas}g | Preço: R$ ${item.preco.toFixed(2)}`;

  const badgeFaixa = document.createElement("span");
  badgeFaixa.classList.add("badge-faixa");
  badgeFaixa.textContent = `Score ${item.score} — ${item.rotulo}`;

  card.append(titulo, detalheTecnico, badgeFaixa);
  return card;
}

function renderizarAnaliseNaPagina() {
  const secaoResultado = document.querySelector("#resultado-analise");
  if (!secaoResultado) return;

  const resumoParagrafo = document.createElement("p");
  resumoParagrafo.classList.add("resumo-analise");
  resumoParagrafo.textContent =
    `Resumo (${tenisProcessados.length} modelos avaliados): Score técnico médio de ${mediaScoreGeral}/10 | ` +
    `Preço médio: R$ ${precoMedioGeral} | Destaques Elite: ${modelosElite.length} modelo(s).`;

  const containerCards = document.createElement("div");
  containerCards.classList.add("grade-resultados");

  tenisProcessados.forEach((item) => {
    containerCards.append(montarCardResultado(item));
  });

  const tituloAgrupamento = document.createElement("h3");
  tituloAgrupamento.classList.add("subtitulo-agrupamento");
  tituloAgrupamento.textContent = "Distribuição por Marca (Agrupamento via reduce)";

  const listaGrupos = document.createElement("ul");
  listaGrupos.classList.add("lista-agrupada");

  Object.entries(agrupadoPorMarca).forEach(([marca, itens]) => {
    const li = document.createElement("li");
    const nomes = itens.map((t) => `${t.nome} (${t.score})`).join(", ");
    li.textContent = `${marca} (${itens.length}): ${nomes}`;
    listaGrupos.append(li);
  });

  secaoResultado.append(resumoParagrafo, containerCards, tituloAgrupamento, listaGrupos);
}

// ==========================================================================
// PARTE 2: Lista Interativa, Delegação e Controles de Estado (Aula 12)
// ==========================================================================

// 1. Fonte de verdade da lista interativa (6 itens com id e 4 propriedades)
const dadosListaComparacao = [
  { id: 1, nome: "Pegasus 42", marca: "Nike", categoria: "Treino diário", testado: true },
  { id: 2, nome: "Wave Neo Pryzma", marca: "Mizuno", categoria: "Amortecimento", testado: true },
  { id: 3, nome: "Adizero SL2", marca: "Adidas", categoria: "Ritmo / Velocidade", testado: false },
  { id: 4, nome: "Gel-Nimbus 27", marca: "Asics", categoria: "Máximo conforto", testado: false },
  { id: 5, nome: "Vomero 18", marca: "Nike", categoria: "Rodagem longa", testado: false },
  { id: 6, nome: "Novablast 5", marca: "Asics", categoria: "Treino versátil", testado: true }
];

let proximoIdTenis = 7;
let apenasTestados = false;

// 2. Função pura para calcular o resumo atualizado
function calcularResumoLista(listaCompleta, listaVisivel) {
  const totalGeral = listaCompleta.length;
  const totalTestados = listaCompleta.filter((item) => item.testado).length;
  const totalVisiveis = listaVisivel.length;
  return { totalGeral, totalTestados, totalVisiveis };
}

// 3. Função que cria cada item da lista com segurança (createElement, textContent, dataset)
function criarElementoItemLista(item) {
  const li = document.createElement("li");
  li.classList.add("card-lista-interativa");
  if (item.testado) {
    li.classList.add("item-testado");
  }
  li.dataset.id = String(item.id);

  const infoDiv = document.createElement("div");
  infoDiv.classList.add("info-item-lista");

  const titulo = document.createElement("strong");
  titulo.textContent = `${item.marca} — ${item.nome}`;

  const detalhe = document.createElement("span");
  detalhe.textContent = `Categoria: ${item.categoria} | Status: ${item.testado ? "Já testado" : "Pendente de teste"}`;

  infoDiv.append(titulo, detalhe);

  const acoesDiv = document.createElement("div");
  acoesDiv.classList.add("acoes-item-lista");

  const btnTestado = document.createElement("button");
  btnTestado.type = "button";
  btnTestado.classList.add("btn-acao-item", "btn-alternar-teste");
  btnTestado.dataset.acao = "alternar-teste";
  btnTestado.dataset.id = String(item.id);
  btnTestado.setAttribute("aria-pressed", String(item.testado));
  btnTestado.textContent = item.testado ? "✓ Testado" : "Marcar testado";

  const btnRemover = document.createElement("button");
  btnRemover.type = "button";
  btnRemover.classList.add("btn-acao-item", "btn-remover-item");
  btnRemover.dataset.acao = "remover";
  btnRemover.dataset.id = String(item.id);
  btnRemover.setAttribute("aria-label", `Remover ${item.nome} da lista`);
  btnRemover.textContent = "Remover";

  acoesDiv.append(btnTestado, btnRemover);
  li.append(infoDiv, acoesDiv);

  return li;
}

// 4. Função central desenhar(): lê os dados, aplica filtros e usa replaceChildren
function desenhar() {
  const ulLista = document.querySelector("#lista-interativa");
  const inputBusca = document.querySelector("#busca-tenis");
  const paragrafoResumo = document.querySelector("#resumo-lista-interativa");

  if (!ulLista || !inputBusca || !paragrafoResumo) return;

  const termoBusca = inputBusca.value.trim().toLowerCase();

  const itensFiltrados = dadosListaComparacao.filter((item) => {
    const correspondeBusca =
      item.nome.toLowerCase().includes(termoBusca) ||
      item.marca.toLowerCase().includes(termoBusca) ||
      item.categoria.toLowerCase().includes(termoBusca);

    const correspondeTeste = !apenasTestados || item.testado;
    return correspondeBusca && correspondeTeste;
  });

  const elementosLi = itensFiltrados.map(criarElementoItemLista);
  ulLista.replaceChildren(...elementosLi);

  const resumo = calcularResumoLista(dadosListaComparacao, itensFiltrados);
  paragrafoResumo.textContent =
    `Exibindo ${resumo.totalVisiveis} de ${resumo.totalGeral} modelo(s) | ` +
    `Já testados: ${resumo.totalTestados} de ${resumo.totalGeral}.`;
}

// 5. Ouvintes nomeados para delegação, filtros, adição e teclado
function aoClicarNaLista(evento) {
  const botao = evento.target.closest("button[data-acao]");
  if (!botao) return;

  const idItem = Number(botao.dataset.id);
  const acao = botao.dataset.acao;
  const indice = dadosListaComparacao.findIndex((item) => item.id === idItem);

  if (indice === -1) return;

  if (acao === "alternar-teste") {
    dadosListaComparacao[indice].testado = !dadosListaComparacao[indice].testado;
  } else if (acao === "remover") {
    dadosListaComparacao.splice(indice, 1);
  }

  desenhar();
}

function aoAlternarFiltroTestados(evento) {
  apenasTestados = !apenasTestados;
  evento.currentTarget.setAttribute("aria-pressed", String(apenasTestados));
  evento.currentTarget.classList.toggle("ativo", apenasTestados);
  desenhar();
}

function aoAdicionarNovoTenis(evento) {
  evento.preventDefault();

  const inputNome = document.querySelector("#novo-nome-tenis");
  const selectMarca = document.querySelector("#nova-marca-tenis");
  const inputCategoria = document.querySelector("#nova-categoria-tenis");

  const nome = inputNome.value.trim();
  const marca = selectMarca.value;
  const categoria = inputCategoria.value.trim();

  if (!nome || !categoria) return;

  dadosListaComparacao.push({
    id: proximoIdTenis++,
    nome,
    marca,
    categoria,
    testado: false
  });

  inputNome.value = "";
  inputCategoria.value = "";
  inputNome.focus();
  desenhar();
}

function iniciarListaInterativa() {
  const ulLista = document.querySelector("#lista-interativa");
  const inputBusca = document.querySelector("#busca-tenis");
  const btnFiltroTestados = document.querySelector("#btn-filtro-testados");
  const formNovoTenis = document.querySelector("#form-novo-tenis");

  if (!ulLista || !inputBusca || !btnFiltroTestados || !formNovoTenis) return;

  ulLista.addEventListener("click", aoClicarNaLista);
  inputBusca.addEventListener("input", desenhar);
  btnFiltroTestados.addEventListener("click", aoAlternarFiltroTestados);
  formNovoTenis.addEventListener("submit", aoAdicionarNovoTenis);
}

// 6. Controle de Menu Mobile (aria-expanded, Escape e clique fora - Desafio Extra)
function iniciarMenuMobile() {
  const btnMenu = document.querySelector("#btn-menu-mobile");
  const navMenu = document.querySelector("#menu-principal");
  if (!btnMenu || !navMenu) return;

  function definirEstadoMenu(aberto) {
    btnMenu.setAttribute("aria-expanded", String(aberto));
    navMenu.classList.toggle("menu-aberto", aberto);
  }

  btnMenu.addEventListener("click", () => {
    const estaAberto = btnMenu.getAttribute("aria-expanded") === "true";
    definirEstadoMenu(!estaAberto);
  });

  // Fecha com Escape devolvendo foco ao botão e cria atalho "/" para busca
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && btnMenu.getAttribute("aria-expanded") === "true") {
      definirEstadoMenu(false);
      btnMenu.focus();
    }

    const tagAtiva = document.activeElement ? document.activeElement.tagName : "";
    const estaDigitando = tagAtiva === "INPUT" || tagAtiva === "TEXTAREA" || tagAtiva === "SELECT";

    if (evento.key === "/" && !estaDigitando) {
      const inputBusca = document.querySelector("#busca-tenis");
      if (inputBusca) {
        evento.preventDefault();
        inputBusca.focus();
      }
    }
  });

  // Desafio Extra: fecha o menu mobile ao clicar fora dele usando closest
  document.addEventListener("click", (evento) => {
    const estaAberto = btnMenu.getAttribute("aria-expanded") === "true";
    if (!estaAberto) return;

    const clicouNoMenu = evento.target.closest("#menu-principal");
    const clicouNoBotao = evento.target.closest("#btn-menu-mobile");

    if (!clicouNoMenu && !clicouNoBotao) {
      definirEstadoMenu(false);
    }
  });

  // Botão fechar aviso de moderação sem onclick inline
  const btnFecharAviso = document.querySelector("#btn-fechar-aviso");
  if (btnFecharAviso) {
    btnFecharAviso.addEventListener("click", (evento) => {
      const caixaAviso = evento.currentTarget.closest(".destaque-box");
      if (caixaAviso) {
        caixaAviso.remove();
      }
    });
  }
}

// Inicialização única ao carregar o script (defer)
renderizarAnaliseNaPagina();
iniciarListaInterativa();
iniciarMenuMobile();
desenhar();
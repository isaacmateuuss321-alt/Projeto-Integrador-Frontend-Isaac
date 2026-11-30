/* ==========================================================================
   First Step — Análise Técnica na Página com Funções e DOM (Aula 11)
   Padrão: processar -> classificar -> mostrar
   ========================================================================== */

// 1. Dados do tema (6 objetos, 4 propriedades em camelCase)
const listaTenisAvaliados = [
  { nome: "Pegasus 42", marca: "Nike", amortecimento: 8.2, pesoGramas: 275, preco: 899.90 },
  { nome: "Wave Neo Pryzma", marca: "Mizuno", amortecimento: 9.2, pesoGramas: 265, preco: 1199.90 },
  { nome: "Adizero SL2", marca: "Adidas", amortecimento: 7.8, pesoGramas: 242, preco: 799.90 },
  { nome: "Gel-Nimbus 27", marca: "Asics", amortecimento: 9.5, pesoGramas: 305, preco: 1299.90 },
  { nome: "Vomero 18", marca: "Nike", amortecimento: 9.1, pesoGramas: 285, preco: 1099.90 },
  { nome: "Novablast 5", marca: "Asics", amortecimento: 8.9, pesoGramas: 255, preco: 999.90 }
];

// ==========================================================================
// BLOCO A: Funções Puras de Cálculo e Classificação (sem mexer no DOM)
// ==========================================================================

// Desafio Extra: Fábrica com closure que fixa o peso da leveza no cálculo
function criarCalculadorScore(pesoLeveza = 0.35) {
  return function calcularScoreTecnico(tenis, fatorAmortecimento = 0.65) {
    // Não altera o objeto recebido (imutabilidade)
    const notaLeveza = Math.max(0, 10 - (tenis.pesoGramas - 220) / 12);
    const score = tenis.amortecimento * fatorAmortecimento + notaLeveza * pesoLeveza;
    return Number(score.toFixed(2));
  };
}

const calcularScorePadrao = criarCalculadorScore(0.35);

// Função classificadora com 3 faixas na ordem correta
function classificarFaixaPerformance(score) {
  if (score >= 8.4) {
    return { rotulo: "Elite / Alta Performance", classeCss: "faixa-elite" };
  } else if (score >= 7.6) {
    return { rotulo: "Intermediário Equilibrado", classeCss: "faixa-intermediario" };
  } else {
    return { rotulo: "Entrada / Treino Leve", classeCss: "faixa-entrada" };
  }
}

// ==========================================================================
// BLOCO B: Transformação dos Dados com map, filter e reduce
// ==========================================================================

// 1. map: gera nova lista com score e classificação sem alterar listaTenisAvaliados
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

// 2. filter: separa apenas os modelos classificados na faixa Elite
const modelosElite = tenisProcessados.filter(
  (item) => item.classeCss === "faixa-elite"
);

// 3. reduce: calcula soma dos scores para média e soma de preços
const totaisGerais = tenisProcessados.reduce(
  (acumulador, item) => {
    return {
      somaScores: acumulador.somaScores + item.score,
      somaPrecos: acumulador.somaPrecos + item.preco
    };
  },
  { somaScores: 0, somaPrecos: 0 }
);

const mediaScoreGeral = (totaisGerais.somaScores / tenisProcessados.length).toFixed(2);
const precoMedioGeral = (totaisGerais.somaPrecos / tenisProcessados.length).toFixed(2);

// 4. Desafio Extra: Agrupamento por marca com reduce
const agrupadoPorMarca = tenisProcessados.reduce((grupos, item) => {
  if (!grupos[item.marca]) {
    grupos[item.marca] = [];
  }
  grupos[item.marca].push(item);
  return grupos;
}, {});

// ==========================================================================
// BLOCO C: Manipulação Segura do DOM (createElement, textContent, append)
// ==========================================================================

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

  // Validação obrigatória (Erro 5: garantir que o ponto de inserção existe)
  if (!secaoResultado) {
    console.error("Elemento #resultado-analise não encontrado no DOM.");
    return;
  }

  // Linha de resumo gerada com reduce
  const resumoParagrafo = document.createElement("p");
  resumoParagrafo.classList.add("resumo-analise");
  resumoParagrafo.textContent =
    `Resumo (${tenisProcessados.length} modelos avaliados): Score técnico médio de ${mediaScoreGeral}/10 | ` +
    `Preço médio: R$ ${precoMedioGeral} | Destaques Elite: ${modelosElite.length} modelo(s).`;

  const containerCards = document.createElement("div");
  containerCards.classList.add("grade-resultados");

  tenisProcessados.forEach((item) => {
    const elementoCard = montarCardResultado(item);
    containerCards.append(elementoCard);
  });

  // Bloco agrupado por marca (Desafio Extra)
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

renderizarAnaliseNaPagina();
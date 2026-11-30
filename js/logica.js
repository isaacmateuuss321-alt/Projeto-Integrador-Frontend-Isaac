/* ==========================================================================
   First Step — Mini-Analisador de Tênis de Corrida (Aula 09 - JS Lógica)
   ==========================================================================
   Tema: Análise técnica e de orçamento para escolha de tênis de corrida.
   Entrada:
     1) Orçamento máximo do corredor (em R$) via prompt(), convertido com Number().
     2) Opção de menu interativo (1-Listar, 2-Resumir, 3-Sair) via do...while.
   Processamento:
     - Valida a entrada numérica (null, vazio, NaN e faixa válida).
     - Percorre a lista de modelos com for...of, classificando o amortecimento
       (if / else if / else) e identificando o perfil da marca (switch).
     - Resume o conjunto contando modelos dentro do orçamento, somando índices
       para média e identificando o modelo de maior amortecimento.
   Saída esperada:
     - Relatório estruturado exibido via console.table() e frases com template
       literal no console do navegador (F12).

   Pseudocódigo:
     1. Definir lista constante com 6 modelos de tênis e suas propriedades.
     2. Ler orçamento máximo com prompt(); aplicar valor padrão se cancelar e validar número.
     3. Para cada tênis da lista:
        a) Classificar amortecimento em 3 faixas (if / else if / else).
        b) Definir recomendação da marca (switch com break e default).
        c) Atualizar contador de modelos acessíveis, soma dos índices e maior nota.
     4. Exibir tabela (console.table) e resumo final (template literal).
     5. Executar menu interativo (do...while) até o usuário escolher sair.
   ========================================================================== */

const catalogoTenis = [
  { nome: "Pegasus 42", marca: "Nike", indiceAmortecimento: 8.0, preco: 899.90 },
  { nome: "Wave Neo Pryzma", marca: "Mizuno", indiceAmortecimento: 9.2, preco: 1199.90 },
  { nome: "Adizero SL2", marca: "Adidas", indiceAmortecimento: 7.8, preco: 799.90 },
  { nome: "Gel-Nimbus 27", marca: "Asics", indiceAmortecimento: 9.5, preco: 1299.90 },
  { nome: "Vomero 18", marca: "Nike", indiceAmortecimento: 9.1, preco: 1099.90 },
  { nome: "Novablast 5", marca: "Asics", indiceAmortecimento: 8.8, preco: 999.90 }
];

// Entrada de parâmetro com prompt(), operador ?? (Desafio Extra) e validação (Erro 2)
const entradaOrcamento = prompt(
  "First Step — Analisador de Tênis\nInforme seu orçamento máximo em R$ (ex: 1000):"
);

// Se o usuário clicar em Cancelar (null), assume "1000" como padrão via ??
const textoOrcamento = (entradaOrcamento ?? "1000").trim();
const orcamentoMaximo = Number(textoOrcamento);

if (textoOrcamento === "" || Number.isNaN(orcamentoMaximo) || orcamentoMaximo <= 0 || orcamentoMaximo > 10000) {
  console.warn("Entrada inválida ou fora da faixa (R$ 1 a R$ 10.000). Utilizando orçamento padrão de R$ 1.000,00.");
}

const limiteValido =
  textoOrcamento !== "" &&
  !Number.isNaN(orcamentoMaximo) &&
  orcamentoMaximo > 0 &&
  orcamentoMaximo <= 10000
    ? orcamentoMaximo
    : 1000;

// Variáveis acumuladoras para o resumo (Seção 12.6)
let qtdDentroOrcamento = 0;
let somaAmortecimento = 0;
let modeloMaiorAmortecimento = catalogoTenis[0];
const relatorioAnalise = [];

// Laço principal: classificação (if/else if/else + switch) e resumo (for...of)
for (const tenis of catalogoTenis) {
  // 1. Classificação em 3 faixas na ordem decrescente correta usando === / >= (Erro 1)
  let nivelConforto = "";
  if (tenis.indiceAmortecimento >= 9.0) {
    nivelConforto = "Máximo conforto";
  } else if (tenis.indiceAmortecimento >= 8.0) {
    nivelConforto = "Amortecimento equilibrado";
  } else {
    nivelConforto = "Foco em leveza e resposta";
  }

  // 2. Switch completo sobre a marca com break em todos os cases e default (Erro 5)
  let destaqueMarca = "";
  switch (tenis.marca) {
    case "Nike":
      destaqueMarca = "Versatilidade para rodagem diária";
      break;
    case "Mizuno":
      destaqueMarca = "Estabilidade e transição suave";
      break;
    case "Adidas":
      destaqueMarca = "Responsividade para treinos de ritmo";
      break;
    case "Asics":
      destaqueMarca = "Alta proteção para longas distâncias";
      break;
    default:
      destaqueMarca = "Marca esportiva selecionada";
      break;
  }

  // 3. Padrões de resumo: contador, acumulador e máximo
  somaAmortecimento += tenis.indiceAmortecimento;

  if (tenis.indiceAmortecimento > modeloMaiorAmortecimento.indiceAmortecimento) {
    modeloMaiorAmortecimento = tenis;
  }

  const cabeNoOrcamento = tenis.preco <= limiteValido ? "Sim" : "Não";
  if (tenis.preco <= limiteValido) {
    qtdDentroOrcamento++;
  }

  relatorioAnalise.push({
    Modelo: tenis.nome,
    Marca: tenis.marca,
    Amortecimento: tenis.indiceAmortecimento,
    Classificacao: nivelConforto,
    PerfilMarca: destaqueMarca,
    PrecoRS: tenis.preco.toFixed(2),
    DentroOrcamento: cabeNoOrcamento
  });
}

const mediaAmortecimento = (somaAmortecimento / catalogoTenis.length).toFixed(2);

console.log(`=== Relatório First Step (Orçamento considerado: R$ ${limiteValido.toFixed(2)}) ===`);
console.table(relatorioAnalise);
console.log(
  `Resumo: ${qtdDentroOrcamento} de ${catalogoTenis.length} modelos cabem no orçamento. ` +
  `Média de amortecimento: ${mediaAmortecimento}/10. ` +
  `Maior amortecimento: ${modeloMaiorAmortecimento.nome} (${modeloMaiorAmortecimento.indiceAmortecimento}/10).`
);

/* ==========================================================================
   Teste de Mesa — 3 Primeiras Voltas do Laço Principal (for...of)
   Considerando limiteValido = 1000:
   --------------------------------------------------------------------------
   | Volta | tenis.nome      | indice | nivelConforto             | dentroOrc | somaAmort |
   |-------|-----------------|--------|---------------------------|-----------|-----------|
   | 1     | Pegasus 42      | 8.0    | Amortecimento equilibrado | Sim (1)   | 8.0       |
   | 2     | Wave Neo Pryzma | 9.2    | Máximo conforto           | Não (1)   | 17.2      |
   | 3     | Adizero SL2     | 7.8    | Foco em leveza e resposta | Sim (2)   | 25.0      |
   --------------------------------------------------------------------------
   ========================================================================== */

// Menu interativo com do...while e atualização explícita da condição de saída (Erro 4 + Desafio Extra)
let opcaoMenu = "";
do {
  const respostaMenu = prompt(
    "Menu Interativo First Step:\n" +
    "1 - Listar modelos no console\n" +
    "2 - Resumir análise de orçamento\n" +
    "3 - Sair"
  );

  // Trata Cancelar (null) como opção de saída para não prender o usuário em loop
  opcaoMenu = (respostaMenu ?? "3").trim().toLowerCase();

  switch (opcaoMenu) {
    case "1":
      console.table(relatorioAnalise);
      break;
    case "2":
      console.log(
        `[Resumo Atualizado] Modelos até R$ ${limiteValido.toFixed(2)}: ${qtdDentroOrcamento} | ` +
        `Destaque conforto: ${modeloMaiorAmortecimento.nome}`
      );
      break;
    case "3":
    case "sair":
      console.log("Consulta interativa encerrada.");
      break;
    default:
      console.log("Opção inválida. Escolha 1, 2 ou 3.");
      break;
  }
} while (opcaoMenu !== "3" && opcaoMenu !== "sair");
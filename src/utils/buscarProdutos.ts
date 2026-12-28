import type { Produto } from "../types/Produto";

// Vocabulário inicial do catálogo
const gruposSinonimos = [
  [
    "fone",
    "fones",
    "headphone",
    "headphones",
    "headset",
    "headsets",
    "earphone",
    "earphones",
    "earbud",
    "earbuds",
    "auricular",
    "auriculares",
  ],
  [
    "celular",
    "celulares",
    "smartphone",
    "smartphones",
    "telemovel",
    "telemoveis",
  ],
  ["tv", "tvs", "televisao", "televisoes", "televisor", "televisores"],
  ["notebook", "notebooks", "laptop", "laptops"],
  ["videogame", "videogames", "console", "consoles"],
  ["geladeira", "geladeiras", "refrigerador", "refrigeradores"],
  ["carregador", "carregadores", "charger", "chargers"],
] as const;

const sinonimos = new Map<string, readonly string[]>();
for (const grupo of gruposSinonimos) {
  for (const palavra of grupo) sinonimos.set(palavra, grupo);
}

const conectivos = new Set([
  "a",
  "o",
  "as",
  "os",
  "de",
  "da",
  "do",
  "das",
  "dos",
  "e",
]);

export function normalizarBusca(texto: unknown): string {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

function compactarCodigo(texto: string): string {
  return texto.replace(/[^a-z0-9]/g, "");
}

function palavrasDoTexto(texto: string): string[] {
  // Trata expressões comuns como uma unidade, inclusive em descrições.
  const simplificado = texto.replace(/\bfones?\s+de\s+ouvido\b/g, "fone");
  return simplificado.match(/[a-z0-9]+/g) ?? [];
}

function prepararBusca(termo: string): string[] {
  const palavras = palavrasDoTexto(termo);
  if (palavras.length <= 1) return palavras;
  const relevantes = palavras.filter((palavra) => !conectivos.has(palavra));
  return [...new Set(relevantes.length ? relevantes : palavras)];
}

interface Campo {
  palavras: string[];
  peso: number;
}

function campo(texto: unknown, peso: number): Campo {
  return { palavras: palavrasDoTexto(normalizarBusca(texto)), peso };
}

function pontuarPalavra(
  palavra: string,
  campos: Campo[],
  codigos: string[]
): number {
  let melhor = 0;
  const equivalentes = sinonimos.get(palavra);

  for (const item of campos) {
    for (const token of item.palavras) {
      if (token === palavra) melhor = Math.max(melhor, item.peso + 12);
      else if (token.startsWith(palavra)) melhor = Math.max(melhor, item.peso);
      else if (equivalentes?.includes(token))
        melhor = Math.max(melhor, item.peso * 0.85);
    }
  }

  // A busca parcial em códigos continua funcionando, inclusive sem hífens.
  
  const codigo = compactarCodigo(palavra);
  if (codigo) {
    if (codigos.includes(codigo)) melhor = Math.max(melhor, 150);
    else if (codigos.some((item) => item.startsWith(codigo)))
      melhor = Math.max(melhor, 90);
    else if (codigos.some((item) => item.includes(codigo)))
      melhor = Math.max(melhor, 40);
  }

  return melhor;
}

export function buscarProdutos(
  produtos: readonly Produto[],
  busca: string
): Produto[] {
  const termo = normalizarBusca(busca);
  if (!termo) return [...produtos];

  const palavras = prepararBusca(termo);
  if (!palavras.length) return [];

  const codigoBusca = compactarCodigo(termo);

  return produtos
    .map((produto, indice) => {
      const nome = normalizarBusca(produto.nome);
      const marca = normalizarBusca(produto.marca);
      const fabricante = normalizarBusca(produto.fabricante);
      const codigos = [produto.codigo, produto.referencia, produto.codigoBarras]
        .map(normalizarBusca)
        .map(compactarCodigo)
        .filter(Boolean);

      const codigoExato = Boolean(codigoBusca && codigos.includes(codigoBusca));
      const especificacoes = Object.entries(produto.especificacoes ?? {})
        .map(([chave, valor]) => `${chave} ${valor}`)
        .join(" ");

      const campos = [
        campo(nome, 100),
        campo(marca, 70),
        campo(fabricante, 65),
        campo(produto.categoria, 40),
        campo(produto.descricao, 25),
        campo(especificacoes, 18),
      ];

      const pontuacoes = palavras.map((palavra) =>
        pontuarPalavra(palavra, campos, codigos)
      );

      if (!codigoExato && pontuacoes.some((pontos) => pontos === 0))
        return null;

      let pontos = pontuacoes.reduce((total, valor) => total + valor, 0);
      if (codigoExato) pontos += 10000;
      if (nome === termo) pontos += 500;
      else if (nome.startsWith(termo)) pontos += 300;
      else if (nome.includes(termo)) pontos += 150;
      if (marca === termo || fabricante === termo) pontos += 120;

      return { produto, pontos, indice };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort(
      (a, b) =>
        b.pontos - a.pontos ||
        Number(b.produto.destaque) - Number(a.produto.destaque) ||
        a.indice - b.indice
    )
    .map((item) => item.produto);
}

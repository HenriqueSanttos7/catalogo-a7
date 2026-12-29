import type { Produto } from "../types/Produto";
import type { Categoria } from "../types/Categoria";

export const LIMITE_CSV = 5 * 1024 * 1024;
export type ModoImportacao = "ambos" | "novos" | "atualizar";
type Campo = Exclude<
  keyof Produto,
  "id" | "imagem" | "imagens" | "especificacoes"
>;

const campos: Record<Campo, string[]> = {
  codigo: ["Código"],
  nome: ["Produto", "Nome"],
  marca: ["Marca"],
  fabricante: ["Fabricante"],
  descricao: ["Descrição"],
  referencia: ["Referência"],
  codigoBarras: ["Código de barras"],
  categoria: ["Categoria", "Slug da categoria"],
  unidade: ["Unidade"],
  preco: ["Preço", "Preço atual"],
  precoAntigo: ["Preço antigo"],
  precoCrediario: ["Crediário", "Preço crediário"],
  formaPagamento: ["Forma de pagamento"],
  estoque: ["Estoque"],
  ativo: ["Ativo"],
  disponivelEcommerce: ["Exibir no catálogo", "Disponível ecommerce"],
  disponivelVenda: ["Disponível para venda"],
  permiteEntrega: ["Permite entrega"],
  promocaoSite: ["Oferta exclusiva", "Promoção site"],
  novidade: ["Novidade"],
  destaque: ["Destaque"],
};

const normalizar = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
const chave = (s: string) => normalizar(s).replace(/[^a-z0-9]/g, "");
const chaveCodigo = (s: string) => s.trim().toLowerCase();
const aliases = new Map<string, Campo>();
for (const campo of Object.keys(campos) as Campo[]) {
  for (const nome of [campo, ...campos[campo]]) aliases.set(chave(nome), campo);
}

type Registro = { linha: number; valores: string[] };
function lerRegistros(texto: string, separador: string): Registro[] {
  const registros: Registro[] = [];
  let valores: string[] = [],
    campo = "",
    linha = 1,
    inicio = 1;
  let aspas = false,
    fechou = false;
  const concluirCampo = () => {
    valores.push(campo);
    campo = "";
    fechou = false;
  };
  const concluirLinha = () => {
    concluirCampo();
    if (valores.some((v) => v.trim()))
      registros.push({ linha: inicio, valores });
    valores = [];
  };

  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"') {
        if (texto[i + 1] === '"') {
          campo += '"';
          i++;
        } else {
          aspas = false;
          fechou = true;
        }
      } else if (c === "\r" || c === "\n") {
        if (c === "\r" && texto[i + 1] === "\n") i++;
        campo += "\n";
        linha++;
      } else campo += c;
      continue;
    }
    if (c === separador) {
      concluirCampo();
      continue;
    }
    if (c === "\r" || c === "\n") {
      concluirLinha();
      if (c === "\r" && texto[i + 1] === "\n") i++;
      linha++;
      inicio = linha;
    } else if (c === '"') {
      if (campo || fechou)
        throw new Error(`Aspas inválidas na linha ${linha}.`);
      aspas = true;
    } else if (fechou) {
      if (c !== " " && c !== "\t")
        throw new Error(`Texto após as aspas na linha ${linha}.`);
    } else campo += c;
  }
  if (aspas) throw new Error(`Aspas não fechadas na linha ${inicio}.`);
  concluirLinha();
  return registros;
}

function detectarSeparador(texto: string) {
  let aspas = false,
    ponto = 0,
    virgula = 0,
    conteudo = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (c === '"') {
      conteudo = true;
      if (aspas && texto[i + 1] === '"') i++;
      else aspas = !aspas;
    } else if (!aspas) {
      if (c === ";") {
        ponto++;
        conteudo = true;
      } else if (c === ",") {
        virgula++;
        conteudo = true;
      } else if ((c === "\n" || c === "\r") && conteudo) break;
      else if (c.trim()) conteudo = true;
    }
  }
  return ponto >= virgula ? ";" : ",";
}

interface LinhaCsv {
  linha: number;
  dados: Partial<Record<Campo, string>>;
  erro?: string;
}
export interface DocumentoCsv {
  linhas: LinhaCsv[];
  ignoradas: string[];
}
export function lerCsvProdutos(conteudo: string): DocumentoCsv {
  const texto = conteudo.replace(/^\uFEFF/, "");
  if (texto.length > LIMITE_CSV) throw new Error("Arquivo maior que 5 MB.");
  const [cabecalho, ...registros] = lerRegistros(
    texto,
    detectarSeparador(texto)
  );
  if (!cabecalho || !registros.length)
    throw new Error(
      "O CSV precisa de cabeçalho e pelo menos uma linha de produtos."
    );
  if (registros.length > 10000)
    throw new Error("Limite de 10.000 produtos por importação.");
  const ignoradas: string[] = [];
  const vistos = new Set<Campo>();
  const colunas = cabecalho.valores.map((titulo) => {
    const campo = aliases.get(chave(titulo));
    if (!campo) {
      ignoradas.push(titulo || "(sem nome)");
      return undefined;
    }
    if (vistos.has(campo)) throw new Error(`Coluna repetida: ${titulo}.`);
    vistos.add(campo);
    return campo;
  });
  if (!vistos.has("codigo")) throw new Error("A coluna Código é obrigatória.");
  return {
    ignoradas,
    linhas: registros.map(({ linha, valores }) => {
      const dados: LinhaCsv["dados"] = {};
      colunas.forEach((campo, i) => {
        if (campo) dados[campo] = valores[i]?.trim() ?? "";
      });
      return {
        linha,
        dados,
        erro:
          valores.length !== colunas.length
            ? "Número de colunas diferente do cabeçalho."
            : undefined,
      };
    }),
  };
}

export async function lerArquivoProdutos(arquivo: File): Promise<DocumentoCsv> {
  if (arquivo.size > LIMITE_CSV) throw new Error("Arquivo maior que 5 MB.");
  const bytes = await arquivo.arrayBuffer();
  let texto: string;
  try {
    texto = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    texto = new TextDecoder("windows-1252").decode(bytes);
  }
  return lerCsvProdutos(texto);
}

function numero(valor: string, inteiro = false): number {
  // Não interpreta 1.234 como milhar: use 1234 ou 1.234,00.
  const decimal = /^\d+(?:[.,]\d{1,2})?$/;
  const agrupado = /^\d{1,3}(?:\.\d{3})+,\d{1,2}$/;
  if (!(decimal.test(valor) || (!inteiro && agrupado.test(valor))))
    throw new Error("Número inválido");
  const n = Number(
    (agrupado.test(valor) ? valor.replace(/\./g, "") : valor).replace(",", ".")
  );
  if (
    !Number.isFinite(n) ||
    n < 0 ||
    !Number.isSafeInteger(inteiro ? n : Math.round(n * 100))
  )
    throw new Error("Número inválido");
  return n;
}
function booleano(s: string): boolean {
  const v = normalizar(s);
  if (["sim", "true", "1", "ativo"].includes(v)) return true;
  if (["nao", "false", "0", "inativo"].includes(v)) return false;
  throw new Error("Use Sim ou Não");
}

export type SituacaoCsv = "novo" | "atualizar" | "ignorado" | "erro";
export interface ResultadoLinhaCsv {
  linha: number;
  codigo: string;
  nome: string;
  situacao: SituacaoCsv;
  mensagem: string;
}
export interface PlanoImportacaoCsv {
  documento: DocumentoCsv;
  modo: ModoImportacao;
  baseProdutos: readonly Produto[];
  baseCategorias: readonly Categoria[];
  produtos: Produto[];
  linhas: ResultadoLinhaCsv[];
  novos: number;
  atualizados: number;
  ignorados: number;
  erros: number;
}
export type ResultadoImportacaoCsv =
  | { sucesso: true; novos: number; atualizados: number }
  | { sucesso: false; mensagem: string };

const textos = [
  "nome",
  "marca",
  "fabricante",
  "descricao",
  "referencia",
  "codigoBarras",
  "unidade",
  "formaPagamento",
] as const;
const precos = ["preco", "precoAntigo", "precoCrediario"] as const;
const booleanos = [
  "ativo",
  "disponivelEcommerce",
  "disponivelVenda",
  "permiteEntrega",
  "promocaoSite",
  "novidade",
  "destaque",
] as const;

export function prepararImportacaoCsv(
  documento: DocumentoCsv,
  modo: ModoImportacao,
  baseProdutos: readonly Produto[],
  baseCategorias: readonly Categoria[]
): PlanoImportacaoCsv {
  const existentes = new Map<string, Produto[]>();
  const frequencias = new Map<string, number>();
  for (const p of baseProdutos) {
    const c = chaveCodigo(p.codigo);
    const lista = existentes.get(c) ?? [];
    lista.push(p);
    existentes.set(c, lista);
  }
  for (const l of documento.linhas) {
    const c = chaveCodigo(l.dados.codigo ?? "");
    frequencias.set(c, (frequencias.get(c) ?? 0) + 1);
  }
  const atualizacoes = new Map<number, Produto>();
  const criados: Produto[] = [];
  const linhas: ResultadoLinhaCsv[] = [];
  let proximoId = baseProdutos.reduce(
    (max, p) => Math.max(max, p.id + 1),
    Date.now()
  );
  for (const linha of documento.linhas) {
    const d = linha.dados;
    const codigo = d.codigo ?? "";
    const c = chaveCodigo(codigo);
    const originais = existentes.get(c) ?? [];
    const original = originais[0];
    const resultado = (situacao: SituacaoCsv, mensagem: string) =>
      linhas.push({
        linha: linha.linha,
        codigo,
        nome: d.nome || original?.nome || "",
        situacao,
        mensagem,
      });
    if (linha.erro) {
      resultado("erro", linha.erro);
      continue;
    }
    if (!codigo) {
      resultado("erro", "Código obrigatório.");
      continue;
    }
    if ((frequencias.get(c) ?? 0) > 1) {
      resultado("erro", "Código duplicado no CSV.");
      continue;
    }
    if (originais.length > 1) {
      resultado("erro", "Código duplicado no cadastro atual.");
      continue;
    }
    if (original && modo === "novos") {
      resultado("ignorado", "Produto já cadastrado.");
      continue;
    }
    if (!original && modo === "atualizar") {
      resultado("ignorado", "Código ainda não cadastrado.");
      continue;
    }
    const p: Produto = original
      ? { ...original }
      : {
          id: proximoId,
          codigo,
          nome: "",
          marca: "",
          descricao: "",
          fabricante: "",
          preco: 0,
          estoque: 0,
          categoria: "",
          imagem: "",
          imagens: [],
          especificacoes: {},
          destaque: false,
          unidade: "UN",
          codigoBarras: "",
          referencia: "",
          ativo: false,
          disponivelEcommerce: false,
          disponivelVenda: true,
          permiteEntrega: true,
          promocaoSite: false,
          novidade: false,
        };
    const erros: string[] = [];
    if (!original) {
      for (const campo of ["nome", "categoria", "preco", "estoque"] as const) {
        if (!d[campo])
          erros.push(`${campos[campo][0]} obrigatório para novo produto`);
      }
    }
    for (const campo of textos) {
      if (d[campo]) p[campo] = d[campo];
    }
    if (d.categoria) {
      const slug = baseCategorias.filter(
        (cat) => normalizar(cat.slug) === normalizar(d.categoria ?? "")
      );
      const candidatas = slug.length
        ? slug
        : baseCategorias.filter(
            (cat) => normalizar(cat.nome) === normalizar(d.categoria ?? "")
          );
      if (candidatas.length !== 1)
        erros.push("Categoria inexistente ou ambígua");
      else if (
        !candidatas[0].ativo &&
        candidatas[0].slug !== original?.categoria
      )
        erros.push("Categoria inativa");
      else p.categoria = candidatas[0].slug;
    }
    for (const campo of precos) {
      const v = d[campo];
      if (!v) continue;
      try {
        p[campo] = numero(v);
      } catch {
        erros.push(`${campos[campo][0]} inválido`);
      }
    }
    if (d.estoque) {
      try {
        p.estoque = numero(d.estoque, true);
      } catch {
        erros.push("Estoque inválido (use inteiro não negativo)");
      }
    }
    for (const campo of booleanos) {
      const v = d[campo];
      if (!v) continue;
      try {
        p[campo] = booleano(v);
      } catch {
        erros.push(`${campos[campo][0]}: use Sim ou Não`);
      }
    }
    if (
      (d.preco || d.precoAntigo) &&
      p.precoAntigo !== undefined &&
      p.precoAntigo <= p.preco
    ) {
      erros.push("Preço antigo deve ser maior que o preço atual");
    }
    if (erros.length) {
      resultado("erro", erros.join("; "));
      continue;
    }
    if (original) {
      // Compara apenas os campos efetivamente importados; demais dados ficam intactos.
      const alterados = (Object.keys(campos) as Campo[]).filter(
        (campo) => p[campo] !== original[campo]
      );
      if (!alterados.length) {
        resultado("ignorado", "Sem alterações.");
        continue;
      }
      atualizacoes.set(original.id, p);
      resultado(
        "atualizar",
        "Alterar: " +
          alterados.map((campo) => campos[campo][0]).join(", ") +
          "."
      );
    } else {
      if (!Number.isSafeInteger(proximoId)) {
        resultado("erro", "Não foi possível gerar um ID válido.");
        continue;
      }
      proximoId++;
      criados.push(p);
      resultado(
        "novo",
        `Preço: ${p.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}; estoque: ${p.estoque}; ${p.ativo ? "ativo" : "inativo"}; ${p.disponivelEcommerce ? "exibir no catálogo" : "fora do catálogo"}.`
      );
    }
  }
  return {
    documento,
    modo,
    baseProdutos,
    baseCategorias,
    produtos: [
      ...baseProdutos.map((p) => atualizacoes.get(p.id) ?? p),
      ...criados,
    ],
    linhas,
    novos: criados.length,
    atualizados: atualizacoes.size,
    ignorados: linhas.filter((l) => l.situacao === "ignorado").length,
    erros: linhas.filter((l) => l.situacao === "erro").length,
  };
}

function celulaCsv(valor: string | number) {
  let texto = String(valor);
  let i = 0;
  while (i < texto.length && (texto.charCodeAt(i) <= 32 || /\s/.test(texto[i])))
    i++;
  if ("=+-@".includes(texto[i] ?? " ") || ["\t", "\r", "\n"].includes(texto[0]))
    texto = "'" + texto;
  return '"' + texto.replace(/"/g, '""') + '"';
}
const montarCsv = (linhas: (string | number)[][]) =>
  "\uFEFF" + linhas.map((l) => l.map(celulaCsv).join(";")).join("\r\n");
export function gerarModeloCsv() {
  return montarCsv([
    Object.values(campos).map((nomes) => nomes[0]),
    [
      "DEMO-001",
      "Produto de exemplo",
      "Marca Exemplo",
      "",
      "Item fictício para demonstração",
      "",
      "",
      "eletronicos",
      "UN",
      "99,90",
      "119,90",
      "109,90",
      "no PIX",
      "10",
      "Não",
      "Não",
      "Sim",
      "Sim",
      "Não",
      "Sim",
      "Não",
    ],
  ]);
}
export function gerarRelatorioCsv(plano: PlanoImportacaoCsv) {
  return montarCsv([
    ["Linha", "Código", "Produto", "Situação", "Mensagem"],
    ...plano.linhas.map((l) => [
      l.linha,
      l.codigo,
      l.nome,
      l.situacao,
      l.mensagem,
    ]),
  ]);
}

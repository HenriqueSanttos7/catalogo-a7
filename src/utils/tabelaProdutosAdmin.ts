import type { Produto } from "../types/Produto";
import type { Categoria } from "../types/Categoria";

export const COLUNAS_PRODUTOS = [
  { id: "codigo", titulo: "Código" },
  { id: "categoria", titulo: "Categoria" },
  { id: "marca", titulo: "Marca" },
  { id: "fabricante", titulo: "Fabricante" },
  { id: "referencia", titulo: "Referência" },
  { id: "codigoBarras", titulo: "Cód. de barras" },
  { id: "preco", titulo: "Preço" },
  { id: "precoAntigo", titulo: "Preço antigo" },
  { id: "precoCrediario", titulo: "Crediário" },
  { id: "estoque", titulo: "Estoque" },
  { id: "ativo", titulo: "Status" },
  { id: "disponivelEcommerce", titulo: "Catálogo" },
  { id: "promocaoSite", titulo: "Oferta site" },
  { id: "pendencias", titulo: "Pendências" },
] as const;

export type ColunaProduto = (typeof COLUNAS_PRODUTOS)[number]["id"];
export type CampoOrdenacao = "nome" | ColunaProduto;
export type OrdenacaoAdmin = { campo: CampoOrdenacao; direcao: "asc" | "desc" };
export type PendenciaProduto = "sem-foto" | "sem-preco" | "sem-estoque";

export const COLUNAS_PADRAO: ColunaProduto[] = [
  "codigo",
  "categoria",
  "preco",
  "estoque",
  "ativo",
];
export const TAMANHOS_PAGINA = [20, 50, 100] as const;
export const PREFERENCIAS_KEY = "catalogo-a7-admin-tabela-produtos";

export const rotulosPendencias: Record<PendenciaProduto, string> = {
  "sem-foto": "Sem foto principal",
  "sem-preco": "Sem preço",
  "sem-estoque": "Sem estoque",
};

export function pendenciasProduto(p: Produto): PendenciaProduto[] {
  const pendencias: PendenciaProduto[] = [];
  if (!p.imagem?.trim()) pendencias.push("sem-foto");
  if (!Number.isFinite(p.preco) || p.preco <= 0) pendencias.push("sem-preco");
  if (!Number.isFinite(p.estoque) || p.estoque <= 0)
    pendencias.push("sem-estoque");
  return pendencias;
}

export function indicadoresProdutos(produtos: readonly Produto[]) {
  const indicadores = {
    ativos: 0,
    "sem-foto": 0,
    "sem-preco": 0,
    "sem-estoque": 0,
  };
  for (const p of produtos) {
    if (p.ativo !== false) indicadores.ativos++;
    for (const pendencia of pendenciasProduto(p)) indicadores[pendencia]++;
  }
  return indicadores;
}

export interface FiltrosAdmin {
  busca: string;
  categoria: string;
  status: string;
  fabricante: string;
  ecommerce: string;
  pendencia: string;
}

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function filtrarProdutosAdmin(
  produtos: readonly Produto[],
  f: FiltrosAdmin
) {
  const palavras = normalizar(f.busca).trim().split(/\s+/).filter(Boolean);
  return produtos.filter((p) => {
    const texto = normalizar(
      [p.nome, p.codigo, p.codigoBarras, p.referencia, p.marca, p.fabricante]
        .filter(Boolean)
        .join(" ")
    );
    if (!palavras.every((palavra) => texto.includes(palavra))) return false;
    if (f.categoria && p.categoria !== f.categoria) return false;
    if (f.fabricante && p.fabricante !== f.fabricante) return false;
    if (f.status === "ativo" && p.ativo === false) return false;
    if (f.status === "inativo" && p.ativo !== false) return false;
    if (
      f.status === "sem-estoque" &&
      !pendenciasProduto(p).includes("sem-estoque")
    )
      return false;
    if (f.ecommerce === "sim" && p.disponivelEcommerce === false) return false;
    if (f.ecommerce === "nao" && p.disponivelEcommerce !== false) return false;
    if (f.pendencia) {
      const pendencias = pendenciasProduto(p);
      if (f.pendencia === "qualquer") return pendencias.length > 0;
      if (f.pendencia === "nenhuma") return pendencias.length === 0;
      return pendencias.some((item) => item === f.pendencia);
    }
    return true;
  });
}

export function mapaCategorias(categorias: readonly Categoria[]) {
  return new Map(categorias.map((c) => [c.slug, c.nome]));
}

const collator = new Intl.Collator("pt-BR", {
  numeric: true,
  sensitivity: "base",
});

export function ordenarProdutosAdmin(
  produtos: readonly Produto[],
  ordem: OrdenacaoAdmin,
  categorias: ReadonlyMap<string, string>
) {
  function valor(p: Produto): string | number | undefined {
    switch (ordem.campo) {
      case "categoria":
        return categorias.get(p.categoria) ?? p.categoria;
      case "ativo":
        return p.ativo !== false ? 1 : 0;
      case "disponivelEcommerce":
        return p.disponivelEcommerce !== false ? 1 : 0;
      case "promocaoSite":
        return p.promocaoSite === true ? 1 : 0;
      case "pendencias":
        return pendenciasProduto(p).length;
      default:
        return p[ordem.campo];
    }
  }
  function ausente(v: string | number | undefined) {
    return (
      v === undefined ||
      (typeof v === "number" && !Number.isFinite(v)) ||
      v === ""
    );
  }
  return [...produtos].sort((a, b) => {
    const va = valor(a);
    const vb = valor(b);
    if (ausente(va) !== ausente(vb)) return ausente(va) ? 1 : -1;
    const diferenca =
      typeof va === "number" &&
      typeof vb === "number" &&
      Number.isFinite(va) &&
      Number.isFinite(vb)
        ? va - vb
        : collator.compare(
            va === undefined ? "" : String(va),
            vb === undefined ? "" : String(vb)
          );
    return (ordem.direcao === "asc" ? diferenca : -diferenca) || a.id - b.id;
  });
}

export function paginarProdutosAdmin<T>(
  lista: readonly T[],
  pagina: number,
  tamanho: number
) {
  const porPagina = TAMANHOS_PAGINA.some((t) => t === tamanho)
    ? tamanho
    : TAMANHOS_PAGINA[0];
  const total = lista.length;
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  const atual = Math.min(
    paginas,
    Math.max(1, Number.isSafeInteger(pagina) ? pagina : 1)
  );
  const inicio = (atual - 1) * porPagina;
  return {
    atual,
    paginas,
    total,
    inicio: total ? inicio + 1 : 0,
    fim: Math.min(inicio + porPagina, total),
    itens: lista.slice(inicio, inicio + porPagina),
  };
}

export function selecionarPagina(
  ids: ReadonlySet<number>,
  produtos: readonly Produto[]
): Set<number> {
  const proximos = new Set(ids);
  const todos = produtos.length > 0 && produtos.every((p) => ids.has(p.id));
  for (const produto of produtos) {
    if (todos) proximos.delete(produto.id);
    else proximos.add(produto.id);
  }
  return proximos;
}

export function lerPreferenciasTabela(storage?: Pick<Storage, "getItem">) {
  const padrao = { colunas: [...COLUNAS_PADRAO], tamanho: 20 };
  try {
    const texto = storage?.getItem(PREFERENCIAS_KEY);
    if (!texto) return padrao;
    const dados: unknown = JSON.parse(texto);
    if (!dados || typeof dados !== "object") return padrao;
    const obj = dados as { colunas?: unknown; tamanho?: unknown };
    const colunas = Array.isArray(obj.colunas)
      ? COLUNAS_PRODUTOS.filter((c) =>
          (obj.colunas as unknown[]).includes(c.id)
        ).map((c) => c.id)
      : padrao.colunas;
    const tamanho =
      TAMANHOS_PAGINA.find((t) => t === obj.tamanho) ?? padrao.tamanho;
    return { colunas, tamanho };
  } catch {
    return padrao;
  }
}

// CSV compatível com separador brasileiro. Campos de texto não são executáveis
// como fórmulas ao abrir em uma planilha; números mantêm o formato decimal.
function csvTexto(valor: unknown) {
  let texto = String(valor ?? "");

  let inicio = 0;

  while (
    inicio < texto.length &&
    (texto.charCodeAt(inicio) <= 31 || /\s/.test(texto.charAt(inicio)))
  ) {
    inicio++;
  }

  const primeiroCaractere = texto.charAt(inicio);

  const formula = ["=", "+", "-", "@"].includes(primeiroCaractere);

  const controleInicial = texto.length > 0 && texto.charCodeAt(0) <= 31;

  if (formula || controleInicial) {
    texto = "'" + texto;
  }

  return '"' + texto.replace(/"/g, '""') + '"';
}

function csvNumero(valor: number | undefined, casas?: number) {
  return typeof valor === "number" && Number.isFinite(valor)
    ? (casas === undefined ? String(valor) : valor.toFixed(casas)).replace(
        ".",
        ","
      )
    : "";
}

export function gerarCsvProdutos(
  produtos: readonly Produto[],
  categorias: ReadonlyMap<string, string>
): string {
  const cabecalho = [
    "Código",
    "Produto",
    "Marca",
    "Fabricante",
    "Referência",
    "Código de barras",
    "Categoria",
    "Unidade",
    "Preço",
    "Preço antigo",
    "Crediário",
    "Estoque",
    "Ativo",
    "Exibir no catálogo",
    "Disponível para venda",
    "Oferta exclusiva",
    "Novidade",
    "Destaque",
    "Foto principal",
    "Pendências",
  ];
  const simNao = (valor: boolean) => csvTexto(valor ? "Sim" : "Não");
  const linhas = produtos.map((p) =>
    [
      csvTexto(p.codigo),
      csvTexto(p.nome),
      csvTexto(p.marca),
      csvTexto(p.fabricante),
      csvTexto(p.referencia),
      csvTexto(p.codigoBarras),
      csvTexto(categorias.get(p.categoria) ?? p.categoria),
      csvTexto(p.unidade),
      csvNumero(p.preco, 2),
      csvNumero(p.precoAntigo, 2),
      csvNumero(p.precoCrediario, 2),
      csvNumero(p.estoque),
      simNao(p.ativo !== false),
      simNao(p.disponivelEcommerce !== false),
      simNao(p.disponivelVenda !== false),
      simNao(p.promocaoSite === true),
      simNao(p.novidade === true),
      simNao(p.destaque),
      simNao(Boolean(p.imagem?.trim())),
      csvTexto(
        pendenciasProduto(p)
          .map((item) => rotulosPendencias[item])
          .join(", ")
      ),
    ].join(";")
  );
  return "\uFEFF" + [cabecalho.map(csvTexto).join(";"), ...linhas].join("\r\n");
}

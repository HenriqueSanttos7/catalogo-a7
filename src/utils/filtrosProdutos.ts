import { disponivelParaVenda } from "./politicaEstoque";
import type { Produto } from "../types/Produto";

export type OrdenacaoProdutos = "relevancia" | "menor-preco" | "maior-preco" | "nome-az" | "nome-za" | "novidades";
export type ModoProdutos = "todos" | "novidades" | "destaques";

export interface FiltrosProdutos {
  categoria: string;
  marcas: string[];
  minimo: string;
  maximo: string;
  estoque: boolean;
  ofertas: boolean;
  exclusivas: boolean;
  ordenacao: OrdenacaoProdutos;
}

export interface ExibicaoFiltros {
  precos: boolean;
  precoAntigo: boolean;
  promocaoSite: boolean;
}

const ordenacoes: readonly OrdenacaoProdutos[] = [
  "relevancia", "menor-preco", "maior-preco", "nome-az", "nome-za", "novidades",
];

export function lerFiltros(
  params: URLSearchParams,
  categoriaFixa: string,
  exibicao: ExibicaoFiltros,
): FiltrosProdutos {
  const ordem = ordenacoes.find((valor) => valor === params.get("ordem")) ?? "relevancia";
  return {
    categoria: categoriaFixa || params.get("categoria") || "",
    marcas: [...new Set(params.getAll("marca").filter(Boolean))],
    minimo: exibicao.precos ? params.get("min") ?? "" : "",
    maximo: exibicao.precos ? params.get("max") ?? "" : "",
    estoque: params.get("estoque") === "1",
    ofertas: (exibicao.promocaoSite || (exibicao.precos && exibicao.precoAntigo)) && params.get("ofertas") === "1",
    exclusivas: exibicao.promocaoSite && params.get("exclusivas") === "1",
    ordenacao: !exibicao.precos && (ordem === "menor-preco" || ordem === "maior-preco") ? "relevancia" : ordem,
  };
}

function lerValor(valor: string): number | undefined {
  const texto = valor.trim();
  if (!texto) return undefined;
  if (!/^\d+(?:[.,]\d{0,2})?$/.test(texto)) return NaN;
  const numero = Number(texto.replace(",", "."));
  return Number.isFinite(numero) && numero >= 0 ? numero : NaN;
}

export function lerFaixa(filtros: Pick<FiltrosProdutos, "minimo" | "maximo">) {
  const minimo = lerValor(filtros.minimo);
  const maximo = lerValor(filtros.maximo);
  const invalida = Number.isNaN(minimo) || Number.isNaN(maximo) ||
    (minimo !== undefined && maximo !== undefined && minimo > maximo);
  return { minimo, maximo, invalida };
}

export function emEstoque(produto: Produto) {
  return disponivelParaVenda(produto);
}

export function emOferta(produto: Produto, exibicao: ExibicaoFiltros) {
  return (exibicao.promocaoSite && produto.promocaoSite === true) ||
    (exibicao.precos && !produto.precoSobConsulta && exibicao.precoAntigo && produto.precoAntigo !== undefined && produto.precoAntigo > produto.preco);
}

export function selecionarModo(produtos: readonly Produto[], modo: ModoProdutos) {
  return produtos.filter((p) =>
    modo === "todos" || (modo === "novidades" && p.novidade === true) || (modo === "destaques" && p.destaque),
  );
}

type Faceta = "categoria" | "marcas";

export function filtrarProdutos(
  produtos: readonly Produto[],
  filtros: FiltrosProdutos,
  exibicao: ExibicaoFiltros,
  ignorar?: Faceta,
) {
  const faixa = lerFaixa(filtros);
  return produtos.filter((p) => {
    if (ignorar !== "categoria" && filtros.categoria && p.categoria !== filtros.categoria) return false;
    if (ignorar !== "marcas" && filtros.marcas.length && !filtros.marcas.includes(p.marca)) return false;
    if (filtros.estoque && !emEstoque(p)) return false;
    if (filtros.ofertas && !emOferta(p, exibicao)) return false;
    if (filtros.exclusivas && (!exibicao.promocaoSite || p.promocaoSite !== true)) return false;
    if (exibicao.precos && !faixa.invalida) {
      if (p.precoSobConsulta && (faixa.minimo !== undefined || faixa.maximo !== undefined)) return false;
      if (faixa.minimo !== undefined && p.preco < faixa.minimo) return false;
      if (faixa.maximo !== undefined && p.preco > faixa.maximo) return false;
    }
    return true;
  });
}

export function contarPor(produtos: readonly Produto[], campo: Faceta) {
  const contagem = new Map<string, number>();
  for (const p of produtos) {
    const chave = campo === "categoria" ? p.categoria : p.marca;
    if (chave) contagem.set(chave, (contagem.get(chave) ?? 0) + 1);
  }
  return contagem;
}

export function ordenarProdutos(produtos: readonly Produto[], ordem: OrdenacaoProdutos, busca: string) {
  return [...produtos].sort((a, b) => {
    switch (ordem) {
      case "menor-preco": case "maior-preco": {
        const ocultos = Number(!!a.precoSobConsulta) - Number(!!b.precoSobConsulta);
        return ocultos || (a.precoSobConsulta ? 0 : ordem === "menor-preco" ? a.preco - b.preco : b.preco - a.preco);
      }
      case "nome-az": return a.nome.localeCompare(b.nome, "pt-BR");
      case "nome-za": return b.nome.localeCompare(a.nome, "pt-BR");
      case "novidades": return Number(b.novidade === true) - Number(a.novidade === true);
      // Com busca, mantém o ranking inteligente. Sem busca, prioriza destaques.
      default: return busca.trim() ? 0 : Number(b.destaque) - Number(a.destaque);
    }
  });
}

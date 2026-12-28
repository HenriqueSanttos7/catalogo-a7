// Tamanho inicial e de cada lote. O cálculo trabalha sobre a lista filtrada.
// Quando houver API, o mesmo tamanho pode ser usado em limit/page do servidor.
export const PRODUTOS_POR_LOTE = 24;
export const PARAM_PAGINA = "pagina";

export function lerPagina(valor: string | null): number {
  if (!valor || !/^\d+$/.test(valor)) return 1;
  const pagina = Number(valor);
  return Number.isSafeInteger(pagina) && pagina >= 1 ? pagina : 1;
}

export function obterConsultaSemPagina(params: URLSearchParams): string {
  const consulta = new URLSearchParams(params);
  consulta.delete(PARAM_PAGINA);
  return consulta.toString();
}

export function paginarProdutos<T>(
  produtos: readonly T[],
  paginaSolicitada: number,
  tamanhoLote = PRODUTOS_POR_LOTE,
) {
  const lote = Number.isSafeInteger(tamanhoLote) && tamanhoLote > 0
    ? tamanhoLote : PRODUTOS_POR_LOTE;
  const total = produtos.length;
  const totalPaginas = Math.max(1, Math.ceil(total / lote));
  const paginaValida = Number.isSafeInteger(paginaSolicitada) && paginaSolicitada > 0
    ? paginaSolicitada : 1;
  const pagina = Math.min(paginaValida, totalPaginas);
  const visiveis = Math.min(total, pagina * lote);
  const restantes = total - visiveis;

  return {
    itens: produtos.slice(0, visiveis),
    total,
    pagina,
    visiveis,
    restantes,
    totalPaginas,
    temMais: restantes > 0,
    proximoLote: Math.min(restantes, lote),
    percentual: total ? (visiveis / total) * 100 : 0,
  };
}

import type { Produto } from "../types/Produto";

export interface VisualizacaoProduto {
  id: number;
  visualizadoEm: number;
}

export const LIMITE_VISUALIZADOS = 20;
export const PRAZO_VISUALIZADOS = 30 * 24 * 60 * 60 * 1000;

export function historicoValido(historico: readonly VisualizacaoProduto[] | undefined, agora: number): VisualizacaoProduto[] {
  if (!Array.isArray(historico)) return [];

  const ids = new Set<number>();
  return [...historico]
    .filter((item) => item && Number.isFinite(item.id) && Number.isFinite(item.visualizadoEm) && item.visualizadoEm >= agora - PRAZO_VISUALIZADOS)
    .sort((a, b) => b.visualizadoEm - a.visualizadoEm)
    .filter((item) => {
      if (ids.has(item.id)) return false;
      ids.add(item.id);
      return true;
    })
    .slice(0, LIMITE_VISUALIZADOS);
}

export function registrarNoHistorico(historico: readonly VisualizacaoProduto[] | undefined, id: number, agora: number): VisualizacaoProduto[] {
  return [
    { id, visualizadoEm: agora },
    ...historicoValido(historico, agora).filter((item) => item.id !== id),
  ].slice(0, LIMITE_VISUALIZADOS);
}

export function produtosDoHistorico(produtos: readonly Produto[], historico: readonly VisualizacaoProduto[] | undefined, agora: number): Produto[] {
  const porId = new Map(produtos.map((produto) => [produto.id, produto]));
  return historicoValido(historico, agora)
    .map((item) => porId.get(item.id))
    .filter((produto): produto is Produto => produto !== undefined);
}

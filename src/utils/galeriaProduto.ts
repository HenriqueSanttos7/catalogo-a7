import type { Produto } from "../types/Produto";

// Preserva a ordem da foto principal e elimina vazios e duplicatas.
export function obterImagensProduto(produto: Pick<Produto, "imagem" | "imagens">): string[] {
  return [...new Set(
    [produto.imagem, ...(produto.imagens ?? [])]
      .filter((url): url is string => typeof url === "string" && url.trim() !== "")
      .map((url) => url.trim()),
  )];
}

export function indiceValido(indice: number, total: number): number {
  if (total <= 0 || !Number.isInteger(indice)) return 0;
  return Math.max(0, Math.min(indice, total - 1));
}

export function navegarImagem(indice: number, total: number, direcao: -1 | 1): number {
  if (total <= 1) return 0;
  return (indiceValido(indice, total) + direcao + total) % total;
}

// A rolagem vertical continua disponível; só gestos horizontais intencionais navegam.
export function direcaoSwipe(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.25) return 0;
  return dx < 0 ? 1 : -1;
}

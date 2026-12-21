// Move o item para a posição originalmente ocupada pelo destino.
export function moverPara<T>(lista: readonly T[], origem: number, destino: number): T[] {
  if (!Number.isInteger(origem) || !Number.isInteger(destino) || origem < 0 || destino < 0 || origem >= lista.length || destino >= lista.length || origem === destino) return [...lista];
  const copia = [...lista];
  const [item] = copia.splice(origem, 1);
  copia.splice(destino, 0, item);
  return copia;
}

export function reordenarPorId<T extends { id: number; ordem: number }>(itens: readonly T[], origem: number, destino: number): T[] {
  const lista = [...itens].sort((a, b) => a.ordem - b.ordem);
  const a = lista.findIndex((item) => item.id === origem);
  const b = lista.findIndex((item) => item.id === destino);
  if (a < 0 || b < 0 || a === b) return [...itens];
  return moverPara(lista, a, b).map((item, indice) => ({ ...item, ordem: indice + 1 }));
}

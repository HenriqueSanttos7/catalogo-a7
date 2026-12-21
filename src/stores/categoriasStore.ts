import { create } from "zustand";
import { persist } from "zustand/middleware";
import { reordenarPorId } from "../utils/reordenarLista";

import { categorias } from "../mocks/categorias";
import type { Categoria } from "../types/Categoria";

interface CategoriasStore {
  categorias: Categoria[];
  salvarCategoria: (categoria: Categoria) => void;
  removerCategoria: (id: number) => void;
  alternarStatus: (id: number) => void;
  reordenarCategoria: (origem: number, destino: number) => void;
  moverCategoria: (id: number, direcao: -1 | 1) => void;
}

export const useCategoriasStore = create<CategoriasStore>()(
  persist(
    (set) => ({
      categorias,

      salvarCategoria: (categoria) =>
        set((state) => ({
          categorias: state.categorias.some((item) => item.id === categoria.id) ? state.categorias.map((item) => (item.id === categoria.id ? categoria : item)) : [...state.categorias, categoria],
        })),

      removerCategoria: (id) =>
        set((state) => ({
          categorias: state.categorias.filter((item) => item.id !== id),
        })),

      alternarStatus: (id) =>
        set((state) => ({
          categorias: state.categorias.map((item) => (item.id === id ? { ...item, ativo: !item.ativo } : item)),
        })),

      reordenarCategoria: (origem, destino) =>
        set((state) => ({ categorias: reordenarPorId(state.categorias, origem, destino) })),

      moverCategoria: (id, direcao) =>
        set((state) => {
          const lista = [...state.categorias].sort((a, b) => a.ordem - b.ordem);

          const indice = lista.findIndex((item) => item.id === id);

          const destino = indice + direcao;

          if (indice < 0 || destino < 0 || destino >= lista.length) {
            return state;
          }

          const [categoria] = lista.splice(indice, 1);

          lista.splice(destino, 0, categoria);

          return {
            categorias: lista.map((item, index) => ({
              ...item,
              ordem: index + 1,
            })),
          };
        }),
    }),

    {
      name: "catalogo-a7-categorias",
    },
  ),
);

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { reordenarPorId } from "../utils/reordenarLista";

import { vitrines } from "../mocks/vitrines";
import type { Vitrine } from "../types/Vitrine";

interface VitrinesStore {
  vitrines: Vitrine[];
  salvarVitrine: (vitrine: Vitrine) => void;
  removerVitrine: (id: number) => void;
  alternarStatus: (id: number) => void;
  reordenarVitrine: (origem: number, destino: number) => void;
  moverVitrine: (id: number, direcao: -1 | 1) => void;
}

export const useVitrinesStore = create<VitrinesStore>()(
  persist(
    (set) => ({
      vitrines,

      salvarVitrine: (vitrine) =>
        set((state) => ({
          vitrines: state.vitrines.some((item) => item.id === vitrine.id)
            ? state.vitrines.map((item) => (item.id === vitrine.id ? vitrine : item))
            : [...state.vitrines, vitrine],
        })),

      removerVitrine: (id) =>
        set((state) => ({
          vitrines: state.vitrines.filter((vitrine) => vitrine.id !== id),
        })),

      alternarStatus: (id) =>
        set((state) => ({
          vitrines: state.vitrines.map((vitrine) =>
            vitrine.id === id ? { ...vitrine, ativo: !vitrine.ativo } : vitrine,
          ),
        })),

      reordenarVitrine: (origem, destino) =>
        set((state) => ({ vitrines: reordenarPorId(state.vitrines, origem, destino) })),

      moverVitrine: (id, direcao) =>
        set((state) => {
          const lista = [...state.vitrines].sort((a, b) => a.ordem - b.ordem);
          const indice = lista.findIndex((vitrine) => vitrine.id === id);
          const destino = indice + direcao;

          if (indice < 0 || destino < 0 || destino >= lista.length) {
            return state;
          }

          const [vitrine] = lista.splice(indice, 1);
          lista.splice(destino, 0, vitrine);

          return {
            vitrines: lista.map((item, index) => ({
              ...item,
              ordem: index + 1,
            })),
          };
        }),
    }),
    {
      name: "catalogo-a7-vitrines",
    },
  ),
);

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== "catalogo-a7-vitrines" && event.key !== null) return;

    void Promise.resolve(useVitrinesStore.persist.rehydrate()).catch(
      (error: unknown) => {
        console.error("Não foi possível sincronizar as vitrines entre abas.", error);
      },
    );
  });
}

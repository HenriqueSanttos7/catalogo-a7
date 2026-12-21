import { create } from "zustand";
import { persist } from "zustand/middleware";
import { reordenarPorId } from "../utils/reordenarLista";

import { banners } from "../mocks/banners";
import type { Banner } from "../types/Banner";

interface BannersStore {
  banners: Banner[];
  salvarBanner: (banner: Banner) => void;
  removerBanner: (id: number) => void;
  alternarStatus: (id: number) => void;
  reordenarBanner: (origem: number, destino: number) => void;
  moverBanner: (id: number, direcao: -1 | 1) => void;
}

export const useBannersStore = create<BannersStore>()(
  persist(
    (set) => ({
      banners,

      // CADASTRAR OU EDITAR
      salvarBanner: (banner) =>
        set((state) => {
          const existe = state.banners.some((item) => item.id === banner.id);

          return {
            banners: existe ? state.banners.map((item) => (item.id === banner.id ? banner : item)) : [...state.banners, banner],
          };
        }),

      // REMOVER
      removerBanner: (id) =>
        set((state) => ({
          banners: state.banners.filter((banner) => banner.id !== id),
        })),

      // ATIVAR OU DESATIVAR
      alternarStatus: (id) =>
        set((state) => ({
          banners: state.banners.map((banner) => (banner.id === id ? { ...banner, ativo: !banner.ativo } : banner)),
        })),

      // ALTERAR ORDEM
      reordenarBanner: (origem, destino) =>
        set((state) => ({ banners: reordenarPorId(state.banners, origem, destino) })),

      moverBanner: (id, direcao) =>
        set((state) => {
          const lista = [...state.banners].sort((a, b) => a.ordem - b.ordem);

          const indice = lista.findIndex((banner) => banner.id === id);

          const destino = indice + direcao;

          if (indice === -1 || destino < 0 || destino >= lista.length) {
            return state;
          }

          const [banner] = lista.splice(indice, 1);

          lista.splice(destino, 0, banner);

          return {
            banners: lista.map((item, index) => ({
              ...item,
              ordem: index + 1,
            })),
          };
        }),
    }),
    {
      name: "catalogo-a7-banners",
    },
  ),
);

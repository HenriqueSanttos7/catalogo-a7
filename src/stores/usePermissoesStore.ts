import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { PerfilUsuario } from "../types/Usuario";
import { permissoesDisponiveis, type Permissao } from "../types/Permissao";

type MapaPermissoes = Record<PerfilUsuario, Permissao[]>;

const permissoesPadrao: MapaPermissoes = {
  administrador: permissoesDisponiveis.map((item) => item.id),

  gerente: [
    "visao_geral",
    "produtos_visualizar",
    "produtos_editar",
    "produtos_precos",
    "categorias",
    "banners",
    "vitrines",
  ],

  operador: [
    "visao_geral",
    "produtos_visualizar",
    "produtos_editar",
    "produtos_precos",
  ],

  visualizador: ["visao_geral", "produtos_visualizar"],
};

interface PermissoesState {
  permissoes: MapaPermissoes;

  alternarPermissao: (perfil: PerfilUsuario, permissao: Permissao) => void;

  temPermissao: (perfil: PerfilUsuario, permissao: Permissao) => boolean;

  restaurarPadrao: (perfil: PerfilUsuario) => void;
}

export const usePermissoesStore = create<PermissoesState>()(
  persist(
    (set, get) => ({
      permissoes: permissoesPadrao,

      alternarPermissao: (perfil, permissao) => {
        if (
          perfil === "administrador" ||
          permissao === "usuarios" ||
          permissao === "permissoes"
        )
          return;

        set((state) => {
          const atuais = state.permissoes[perfil];

          const novas = new Set(atuais);

          if (novas.has(permissao)) {
            novas.delete(permissao);

            if (permissao === "produtos_visualizar") {
              novas.delete("produtos_editar");
              novas.delete("produtos_precos");
            }
          } else {
            novas.add(permissao);

            if (
              permissao === "produtos_editar" ||
              permissao === "produtos_precos"
            ) {
              novas.add("produtos_visualizar");
            }
          }

          return {
            permissoes: {
              ...state.permissoes,
              [perfil]: [...novas],
            },
          };
        });
      },

      temPermissao: (perfil, permissao) => {
        if (perfil === "administrador") return true;

        if (permissao === "usuarios" || permissao === "permissoes")
          return false;

        return get().permissoes[perfil].includes(permissao);
      },

      restaurarPadrao: (perfil) =>
        set((state) => ({
          permissoes: {
            ...state.permissoes,
            [perfil]: [...permissoesPadrao[perfil]],
          },
        })),
    }),
    {
      name: "catalogo-a7-permissoes",
    }
  )
);

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === "catalogo-a7-permissoes") {
      void usePermissoesStore.persist.rehydrate();
    }
  });
}

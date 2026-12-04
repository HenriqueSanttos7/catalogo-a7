import { create } from "zustand";
import { persist } from "zustand/middleware";
import { empresa } from "../mocks/empresa";
import type { Empresa } from "../types/Empresa";

interface EmpresaStore {
  configuracoes: Empresa;
  salvarConfiguracoes: (dados: Empresa) => void;
  restaurarConfiguracoes: () => void;
}

export const useEmpresaStore = create<EmpresaStore>()(
  persist(
    (set) => ({
      configuracoes: empresa,

      salvarConfiguracoes: (dados) => {
        set({ configuracoes: dados });
      },

      restaurarConfiguracoes: () => {
        set({ configuracoes: empresa });
      },
    }),
    {
      name: "catalogo-a7-empresa",
    },
  ),
);

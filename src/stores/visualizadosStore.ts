import { create } from "zustand";
import { persist } from "zustand/middleware";
import { historicoValido, registrarNoHistorico, type VisualizacaoProduto } from "../utils/historicoVisualizados";

interface VisualizadosState {
  historicos: Record<string, VisualizacaoProduto[]>;
  registrar: (chave: string, id: number) => void;
  limpar: (chave: string) => void;
}

export const useVisualizadosStore = create<VisualizadosState>()(
  persist(
    (set) => ({
      historicos: {},
      registrar: (chave, id) => {
        if (!Number.isFinite(id)) return;

        const agora = Date.now();
        set((anterior) => {
          const historicos: VisualizadosState["historicos"] = {};
          // Descarta históricos expirados ao registrar novos acessos.
          for (const [escopo, itens] of Object.entries(anterior.historicos)) {
            const validos = historicoValido(itens, agora);
            if (validos.length) historicos[escopo] = validos;
          }
          historicos[chave] = registrarNoHistorico(historicos[chave], id, agora);
          return { historicos };
        });
      },
      limpar: (chave) => set((anterior) => {
        const historicos = { ...anterior.historicos };
        delete historicos[chave];
        return { historicos };
      }),
    }),
    {
      name: "catalogo-a7-visualizados",
      partialize: (state) => ({ historicos: state.historicos }),
    },
  ),
);

import { useEmpresaStore } from "../../stores/empresaStore";
import { obterConfiguracaoEstoque, ordenarDisponibilidade } from "../../utils/politicaEstoque";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useProdutos } from "../../hooks/useProdutos";
import { useChaveHistoricoVisualizados } from "../../hooks/useHistoricoVisualizados";
import { useVisualizadosStore } from "../../stores/visualizadosStore";
import { produtosDoHistorico } from "../../utils/historicoVisualizados";
import ScrollReveal from "../ui/ScrollReveal";
import CarrosselProdutos from "./CarrosselProdutos";

export default function VisualizadosRecentemente() {
  const chave = useChaveHistoricoVisualizados();
  const historico = useVisualizadosStore((state) => state.historicos[chave]);
  const limpar = useVisualizadosStore((state) => state.limpar);
  const produtos = useProdutos();
  const estoque = useEmpresaStore((s) => s.configuracoes.estoque);
  const [agora] = useState(() => Date.now());

  // Usa o catálogo atual: nada de guardar fotos, nomes ou preços desatualizados.
  const visualizados = ordenarDisponibilidade(produtosDoHistorico(produtos, historico, agora), obterConfiguracaoEstoque(estoque));
  if (!visualizados.length) return null;

  return (
    <ScrollReveal className="mt-10 md:mt-14">
      <CarrosselProdutos
        key={chave}
        titulo="Visualizados recentemente"
        produtos={visualizados}
      />
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={() => {
            limpar(chave);
            toast.success("Histórico de visualizações limpo.");
          }}
          className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-gray-500 transition-colors hover:bg-gray-50 hover:text-primary"
        >
          <Trash2 size={15} aria-hidden="true" /> Limpar histórico
        </button>
      </div>
    </ScrollReveal>
  );
}

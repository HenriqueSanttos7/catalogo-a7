import { useEffect } from "react";
import { useEmpresaStore } from "../stores/empresaStore";
import { useAuthStore } from "../stores/authStore";
import { useVisualizadosStore } from "../stores/visualizadosStore";

// Separa os históricos por empresa e identidade. O visitante não herda
// automaticamente o histórico de outras contas usadas no mesmo navegador.
export function useChaveHistoricoVisualizados(): string {
  const empresaId = useEmpresaStore((state) => state.configuracoes.id);
  const usuario = useAuthStore((state) => state.usuario);
  const autenticado = useAuthStore((state) => state.isAuthenticated);
  const identidade = autenticado && usuario
    ? [usuario.perfil, usuario.id]
    : ["visitante"];
  return JSON.stringify([empresaId, ...identidade]);
}

export function useRegistrarVisualizacao(produtoId: number | undefined) {
  const chave = useChaveHistoricoVisualizados();
  const registrar = useVisualizadosStore((state) => state.registrar);

  useEffect(() => {
    if (produtoId !== undefined) registrar(chave, produtoId);
  }, [chave, produtoId, registrar]);
}

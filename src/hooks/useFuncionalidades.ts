import { useEmpresaStore } from "../stores/empresaStore";

export function useFuncionalidades() {
  return useEmpresaStore((state) => state.configuracoes.funcionalidades);
}

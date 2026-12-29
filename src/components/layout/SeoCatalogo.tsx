import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useEmpresaStore } from "../../stores/empresaStore";
import { useProdutosStore } from "../../stores/produtosStore";
import { useCategoriasStore } from "../../stores/categoriasStore";
import { resolverSeo } from "../../utils/seoCatalogo";
import { aplicarSeo } from "../../utils/aplicarSeo";

// Instalar uma vez no App, dentro do BrowserRouter, fora de Suspense.
export default function SeoCatalogo() {
  const { pathname, search } = useLocation();
  const empresa = useEmpresaStore((s) => s.configuracoes);
  const produtos = useProdutosStore((s) => s.produtos);
  const categorias = useCategoriasStore((s) => s.categorias);
  const dados = useMemo(
    () =>
      resolverSeo({
        empresa,
        produtos,
        categorias,
        pathname,
        search,
        origemAtual: window.location.origin,
        desenvolvimento: import.meta.env.DEV,
      }),
    [empresa, produtos, categorias, pathname, search]
  );

  useEffect(() => {
    aplicarSeo(dados);
  }, [dados]);
  return null;
}

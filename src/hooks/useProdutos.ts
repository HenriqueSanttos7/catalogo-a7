import { useMemo } from "react";
import { useProdutosStore } from "../stores/produtosStore";
import { useCategoriasStore } from "../stores/categoriasStore";
import { useEmpresaStore } from "../stores/empresaStore";
import { obterConfiguracaoEstoque, ordenarDisponibilidade, produtoVisivel } from "../utils/politicaEstoque";

export function useProdutos() {
  const produtos = useProdutosStore((state) => state.produtos);
  const categorias = useCategoriasStore((state) => state.categorias);
  const configuracao = useEmpresaStore((state) => state.configuracoes.estoque);

  return useMemo(() => {
    const categoriasAtivas = new Set(categorias.filter((c) => c.ativo).map((c) => c.slug));
    const config = obterConfiguracaoEstoque(configuracao);
    const visiveis = produtos.filter((produto) => produtoVisivel(produto, categoriasAtivas, config));
    return ordenarDisponibilidade(visiveis, config);
  }, [produtos, categorias, configuracao]);
}

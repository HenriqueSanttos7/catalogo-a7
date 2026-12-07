import { useMemo } from "react";
import { useProdutosStore } from "../stores/produtosStore";
import { useCategoriasStore } from "../stores/categoriasStore";

export function useProdutos() {
  const produtos = useProdutosStore((state) => state.produtos);

  const categorias = useCategoriasStore((state) => state.categorias);

  return useMemo(() => {
    const categoriasAtivas = new Set(categorias.filter((categoria) => categoria.ativo).map((categoria) => categoria.slug));

    return produtos.filter((produto) => produto.ativo !== false && produto.disponivelEcommerce !== false && categoriasAtivas.has(produto.categoria));
  }, [produtos, categorias]);
}

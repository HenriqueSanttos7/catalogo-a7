import { useMemo } from "react";
import { useCarrinhoStore } from "../stores/carrinhoStore";
import { useProdutosStore } from "../stores/produtosStore";
import { useCategoriasStore } from "../stores/categoriasStore";
import { validarItensEstoque } from "../utils/politicaEstoque";

export function useValidacaoCarrinho() {
  const itens = useCarrinhoStore((s) => s.itens);
  const produtos = useProdutosStore((s) => s.produtos);
  const categorias = useCategoriasStore((s) => s.categorias);
  return useMemo(() => {
    const situacoes = validarItensEstoque(itens, produtos, categorias);
    return {
      situacoes,
      temProblemas: [...situacoes.values()].some((s) => !!s.mensagem),
    };
  }, [itens, produtos, categorias]);
}

// Revalida na hora da ação, mesmo que o estado tenha mudado com o formulário aberto.
export function carrinhoTemProblemasAgora() {
  const situacoes = validarItensEstoque(
    useCarrinhoStore.getState().itens,
    useProdutosStore.getState().produtos,
    useCategoriasStore.getState().categorias
  );
  return [...situacoes.values()].some((s) => !!s.mensagem);
}

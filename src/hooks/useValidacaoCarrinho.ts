import { useMemo } from "react";
import { useCarrinhoStore } from "../stores/carrinhoStore";
import { useProdutosStore } from "../stores/produtosStore";
import { useCategoriasStore } from "../stores/categoriasStore";
import { validarItensEstoque } from "../utils/politicaEstoque";

function atualizarItens(itens: ReturnType<typeof useCarrinhoStore.getState>["itens"], produtos: ReturnType<typeof useProdutosStore.getState>["produtos"]) {
  const porId = new Map(produtos.map((p) => [p.id, p]));
  return itens.map((item) => ({ ...item, produto: porId.get(item.produto.id) ?? { ...item.produto, precoSobConsulta: true } }));
}

export function itensAtuaisAgora() {
  return atualizarItens(useCarrinhoStore.getState().itens, useProdutosStore.getState().produtos);
}

export function useValidacaoCarrinho() {
  const itens = useCarrinhoStore((s) => s.itens);
  const produtos = useProdutosStore((s) => s.produtos);
  const categorias = useCategoriasStore((s) => s.categorias);
  return useMemo(() => {
    const situacoes = validarItensEstoque(itens, produtos, categorias);
    return { situacoes, itensAtuais: atualizarItens(itens, produtos), temProblemas: [...situacoes.values()].some((s) => !!s.mensagem) };
  }, [itens, produtos, categorias]);
}

// Revalida na hora da ação, mesmo que o estado tenha mudado com o formulário aberto.
export function carrinhoTemProblemasAgora() {
  const situacoes = validarItensEstoque(
    useCarrinhoStore.getState().itens,
    useProdutosStore.getState().produtos,
    useCategoriasStore.getState().categorias,
  );
  return [...situacoes.values()].some((s) => !!s.mensagem);
}

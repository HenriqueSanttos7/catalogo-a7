import { ajustarQuantidade, quantidadeInteira, quantidadeValida, regrasQuantidade, somarQuantidade, quantidadeComUnidade, unidadeProduto, obterConfiguracaoComercial } from "../utils/regrasComerciais";
import { useProdutosStore } from "./produtosStore";
import { useCategoriasStore } from "./categoriasStore";
import { limiteEstoque, produtoPublicado } from "../utils/politicaEstoque";
import ImagemProduto from "../components/ui/ImagemProduto";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "sonner";
import { CheckCircle } from "lucide-react";

import type { Produto } from "../types/Produto";
import { useEmpresaStore } from "./empresaStore";

function produtoAtual(id: number): Produto | undefined {
  const produto = useProdutosStore.getState().produtos.find((p) => p.id === id);
  const categoriasAtivas = new Set(useCategoriasStore.getState().categorias.filter((c) => c.ativo).map((c) => c.slug));
  return produto && produtoPublicado(produto, categoriasAtivas) ? produto : undefined;
}

interface ItemCarrinho {
  produto: Produto;
  quantidade: number;
}

interface CarrinhoStore {
  itens: ItemCarrinho[];

  adicionarProduto: (produto: Produto, quantidade?: number) => void;
  removerProduto: (id: number) => void;
  alterarQuantidade: (id: number, quantidade: number) => void;
  limparCarrinho: () => void;
}

export const useCarrinhoStore = create<CarrinhoStore>()(
  persist(
    (set, get) => ({
      itens: [],

      // ADICIONAR PRODUTO
      adicionarProduto: (produto, quantidade) => {
        if (!useEmpresaStore.getState().configuracoes.funcionalidades.carrinho) return;
        const atual = produtoAtual(produto.id);
        if (!atual || limiteEstoque(atual) <= 0) {
          toast.error("Produto indisponível.");
          return;
        }
        produto = atual;

        const existente = get().itens.find((item) => item.produto.id === produto.id);
        const quantidadeAtual = existente?.quantidade ?? 0;
        const { minimo, incremento } = regrasQuantidade(produto);
        if (existente && (!quantidadeValida(produto, quantidadeAtual) || quantidadeAtual > limiteEstoque(produto))) {
          toast.warning("Revise a quantidade do produto no carrinho.");
          return;
        }
        const inicial = existente ? incremento : minimo;
        const solicitada = quantidade ?? inicial;
        if (solicitada < inicial || quantidadeInteira(solicitada) % quantidadeInteira(incremento) !== 0) return;
        const disponivel = somarQuantidade(limiteEstoque(produto), -quantidadeAtual);
        if (disponivel < inicial) {
          toast.warning("Limite de estoque atingido");
          return;
        }
        const quantidadeAdicionada = Math.min(solicitada, disponivel);
        const empresa = useEmpresaStore.getState().configuracoes;
        const exibirPrecos = empresa.funcionalidades.exibirPrecos && !produto.precoSobConsulta;
        const comercial = obterConfiguracaoComercial(empresa.comercial);

        set((state) => ({
          itens: existente
            ? state.itens.map((item) =>
                item.produto.id === produto.id
                  ? {
                      produto,
                      quantidade: somarQuantidade(quantidadeAtual, quantidadeAdicionada),
                    }
                  : item,
              )
            : [
                ...state.itens,
                {
                  produto,
                  quantidade: quantidadeAdicionada,
                },
              ],
        }));

        if (quantidadeAdicionada < quantidade) {
          toast.warning("Quantidade ajustada ao estoque", {
            description: `${quantidadeComUnidade(produto, quantidadeAdicionada, true)} adicionada(s).`,
          });
        } else {
          toast(
            <div className="flex items-center gap-3">
              {/* IMAGEM DO PRODUTO */}
              <ImagemProduto src={produto.imagem} alt={produto.nome} className="h-14 w-14 shrink-0 rounded-lg border border-gray-100 bg-white object-contain p-1" />

              {/* INFORMAÇÕES */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-green-600">
                  <CheckCircle size={16} />
                  Produto adicionado!
                </div>

                <p className="mt-1 line-clamp-2 text-sm text-gray-700">{produto.nome}</p>

                {produto.precoSobConsulta && empresa.funcionalidades.exibirPrecos && <p className="mt-1 text-xs text-gray-500">{comercial.mensagemPrecoConsulta}</p>}
                {exibirPrecos && (
                  <p className="mt-1 text-xs text-gray-500">
                    {quantidadeComUnidade(produto, quantidadeAdicionada, true)} ·{" "}
                    {produto.preco.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                    {" / " + unidadeProduto(produto)}
                  </p>
                )}
              </div>
            </div>,
          );
        }
      },

      // REMOVER PRODUTO
      removerProduto: (id) => {
        const produto = get().itens.find((item) => item.produto.id === id);

        if (!produto) return;

        set((state) => ({
          itens: state.itens.filter((item) => item.produto.id !== id),
        }));

        toast.info("Produto removido do carrinho", {
          description: produto.produto.nome,
        });
      },

      // ALTERAR QUANTIDADE
      alterarQuantidade: (id, quantidade) => {
        if (!Number.isFinite(quantidade)) return;
        const atual = produtoAtual(id);
        const limite = limiteEstoque(atual);
        if (!limite) {
          toast.warning("Produto indisponível. Remova-o do carrinho.");
          return;
        }

        set((state) => ({
          itens: state.itens.map((item) =>
            item.produto.id === id
              ? {
                  ...item,
                  produto: atual!,
                  quantidade: ajustarQuantidade(quantidade, regrasQuantidade(atual).minimo, regrasQuantidade(atual).incremento, limite),
                }
              : item,
          ),
        }));
      },

      // LIMPAR CARRINHO
      limparCarrinho: () => set({ itens: [] }),
    }),

    // PERSISTÊNCIA NO LOCALSTORAGE
    {
      name: "catalogo-a7-carrinho",
    },
  ),
);

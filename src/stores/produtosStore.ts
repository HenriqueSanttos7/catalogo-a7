import { create } from "zustand";
import { persist } from "zustand/middleware";

import { produtos } from "../mocks/produtos";
import type { Produto } from "../types/Produto";

interface ProdutosStore {
  produtos: Produto[];
  salvarProduto: (produto: Produto) => void;
  removerProduto: (id: number) => void;
  alternarStatus: (id: number) => void;
}

export const useProdutosStore = create<ProdutosStore>()(
  persist(
    (set) => ({
      produtos: produtos.map((produto) => ({
        ...produto,
        ativo: produto.ativo ?? true,
        codigoBarras: produto.codigoBarras ?? "",
        referencia: produto.referencia ?? "",
        unidade: produto.unidade ?? "UN",
        fabricante: produto.fabricante ?? "",
        disponivelEcommerce: produto.disponivelEcommerce ?? true,
        disponivelVenda: produto.disponivelVenda ?? true,
        permiteEntrega: produto.permiteEntrega ?? true,
        promocaoSite: produto.promocaoSite ?? false,
      })),

      // CADASTRAR OU EDITAR
      salvarProduto: (produto) =>
        set((state) => ({
          produtos: state.produtos.some((item) => item.id === produto.id) ? state.produtos.map((item) => (item.id === produto.id ? produto : item)) : [...state.produtos, produto],
        })),

      // EXCLUIR PRODUTO
      removerProduto: (id) =>
        set((state) => ({
          produtos: state.produtos.filter((produto) => produto.id !== id),
        })),

      // ATIVAR OU DESATIVAR
      alternarStatus: (id) =>
        set((state) => ({
          produtos: state.produtos.map((produto) => (produto.id === id ? { ...produto, ativo: produto.ativo === false } : produto)),
        })),
    }),

    {
      name: "catalogo-a7-produtos",
    },
  ),
);

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== "catalogo-a7-produtos" && event.key !== null) return;

    void Promise.resolve(useProdutosStore.persist.rehydrate()).catch(
      (error: unknown) => {
        console.error("Não foi possível sincronizar os produtos entre abas.", error);
      },
    );
  });
}

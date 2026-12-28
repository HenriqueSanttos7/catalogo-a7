import { create } from "zustand";
import { persist } from "zustand/middleware";

import { produtos } from "../mocks/produtos";
import type { Produto } from "../types/Produto";
import { useAuthStore } from "./authStore";
import { useUsuariosStore } from "./useUsuariosStore";
import { usePermissoesStore } from "./usePermissoesStore";
import { useCategoriasStore } from "./categoriasStore";
import type { Permissao } from "../types/Permissao";
import {
  aplicarPlanoLista, conferirOriginais, prepararEdicaoMassa,
  type PlanoEdicaoMassa, type ResultadoAplicacao,
} from "../utils/edicaoProdutosMassa";

function acessoMassaAtual() {
  const { usuario, isAuthenticated } = useAuthStore.getState();
  const cadastro = useUsuariosStore.getState().usuarios.find((u) => u.id === usuario?.id && u.ativo);
  const perfil = import.meta.env.DEV && isAuthenticated && usuario?.perfil === "admin" ? cadastro?.perfil : undefined;
  const pode = (permissao: Permissao) =>
    perfil !== undefined && usePermissoesStore.getState().temPermissao(perfil, permissao);
  const visualizar = pode("produtos_visualizar");
  return {
    editar: visualizar && pode("produtos_editar"),
    precos: visualizar && pode("produtos_precos"),
  };
}

interface ProdutosStore {
  produtos: Produto[];
  salvarProduto: (produto: Produto) => void;
  removerProduto: (id: number) => void;
  alternarStatus: (id: number) => void;
  aplicarEdicaoEmMassa: (plano: PlanoEdicaoMassa) => ResultadoAplicacao;
}

export const useProdutosStore = create<ProdutosStore>()(
  persist(
    (set, get) => ({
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

      // EDIÇÃO EM MASSA — recalcula e valida antes de uma única atualização.
      aplicarEdicaoEmMassa: (plano: PlanoEdicaoMassa): ResultadoAplicacao => {
        const anteriores = get().produtos;
        if (!conferirOriginais(anteriores, plano)) {
          return { sucesso: false, mensagem: "Os produtos foram alterados desde a prévia. Volte e revise novamente." };
        }

        const revisao = prepararEdicaoMassa(
          anteriores,
          plano.originais.map((p) => p.id),
          plano.alteracoes,
          useCategoriasStore.getState().categorias,
          acessoMassaAtual(),
        );
        if (!revisao.sucesso) return revisao;

        try {
          set({ produtos: aplicarPlanoLista(anteriores, revisao.plano) });
          return { sucesso: true, quantidade: revisao.plano.mudancas.length };
        } catch {
          // persist pode lançar depois da atualização em memória (ex.: quota).
          // Restaura os dados anteriores e evita informar sucesso parcial.
          try { set({ produtos: anteriores }); } catch { /* armazenamento indisponível */ }
          return { sucesso: false, mensagem: "Não foi possível salvar. Verifique o armazenamento e tente novamente." };
        }
      },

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

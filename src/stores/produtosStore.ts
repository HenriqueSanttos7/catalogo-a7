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

import {
  prepararImportacaoCsv, type PlanoImportacaoCsv, type ResultadoImportacaoCsv,
} from "../utils/importarProdutosCsv";

import type { Atividade, AutorAtividade, TipoAtividade } from "../types/Atividade";
import { anexarAtividade, camposPreco, compararListas, criarAtividade } from "../utils/historicoProdutos";

function autorAtual(): AutorAtividade | undefined {
  const { usuario, isAuthenticated } = useAuthStore.getState();
  if (!import.meta.env.DEV || !isAuthenticated || usuario?.perfil !== "admin") return undefined;
  const cadastro = useUsuariosStore.getState().usuarios.find((u) => u.id === usuario.id && u.ativo);
  return cadastro ? { id: cadastro.id, nome: cadastro.nome, perfil: cadastro.perfil } : undefined;
}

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
  historico: Atividade[];
  salvarProduto: (produto: Produto) => void;
  removerProduto: (id: number) => void;
  alternarStatus: (id: number) => void;
  aplicarEdicaoEmMassa: (plano: PlanoEdicaoMassa) => ResultadoAplicacao;
  aplicarImportacaoCsv: (plano: PlanoImportacaoCsv) => ResultadoImportacaoCsv;
}

export const useProdutosStore = create<ProdutosStore>()(
  persist(
    (set, get) => {
      // Produtos e histórico usam a mesma chave de persistência: não há uma
      // gravação separada que possa deixar uma operação sem registro.
      function gravar(novos: Produto[], tipo: TipoAtividade) {
        const autor = autorAtual();
        if (!autor) throw new Error("Sessão administrativa inválida.");
        const anteriores = get().produtos;
        const historicoAnterior = get().historico;
        const alteracoes = compararListas(anteriores, novos);
        if (!alteracoes.length) return;
        const acesso = acessoMassaAtual();
        if (tipo === "inclusao" || tipo === "csv") {
          if (!acesso.editar || !acesso.precos) throw new Error("Permissão de edição e preços necessária.");
        } else if (tipo === "exclusao" || tipo === "status") {
          if (!acesso.editar) throw new Error("Permissão de edição necessária.");
        } else {
          const campos = alteracoes.flatMap((p) => p.campos);
          if ((campos.some((c) => camposPreco.has(c.campo)) && !acesso.precos) ||
              (campos.some((c) => !camposPreco.has(c.campo)) && !acesso.editar)) {
            throw new Error("Sem permissão para alterar os campos selecionados.");
          }
        }
        const historico = anexarAtividade(historicoAnterior, criarAtividade(tipo, autor, alteracoes));
        try {
          set({ produtos: novos, historico });
        } catch {
          try { set({ produtos: anteriores, historico: historicoAnterior }); } catch { /* armazenamento indisponível */ }
          throw new Error("Não foi possível salvar o produto e o histórico. Verifique o armazenamento.");
        }
      }

      return {
        historico: [],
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
            gravar(aplicarPlanoLista(anteriores, revisao.plano), "massa");
            return { sucesso: true, quantidade: revisao.plano.mudancas.length };
          } catch (erro) {
            return { sucesso: false, mensagem: erro instanceof Error ? erro.message : "Não foi possível salvar." };
          }
        },

        // IMPORTAÇÃO CSV — valida novamente e troca a lista de uma só vez.
        aplicarImportacaoCsv: (plano) => {
          const acesso = acessoMassaAtual();
          if (!acesso.editar || !acesso.precos) {
            return { sucesso: false, mensagem: "Importar exige permissão de edição e preços." };
          }
          const anteriores = get().produtos;
          const categorias = useCategoriasStore.getState().categorias;
          if (plano.baseProdutos !== anteriores || plano.baseCategorias !== categorias) {
            return { sucesso: false, mensagem: "Os cadastros mudaram. Revise a prévia atualizada antes de confirmar novamente." };
          }
          const revisao = prepararImportacaoCsv(plano.documento, plano.modo, anteriores, categorias);
          if (revisao.erros || !(revisao.novos + revisao.atualizados)) {
            return { sucesso: false, mensagem: "Não há uma importação válida para salvar." };
          }
          try {
            gravar(revisao.produtos, "csv");
            return { sucesso: true, novos: revisao.novos, atualizados: revisao.atualizados };
          } catch (erro) {
            return { sucesso: false, mensagem: erro instanceof Error ? erro.message : "Não foi possível importar." };
          }
        },

        // CADASTRAR OU EDITAR
        salvarProduto: (produto) => {
          const atuais = get().produtos;
          const existe = atuais.some((item) => item.id === produto.id);
          gravar(existe ? atuais.map((item) => item.id === produto.id ? produto : item) : [...atuais, produto],
            existe ? "edicao" : "inclusao");
        },

        // EXCLUIR PRODUTO
        removerProduto: (id) => {
          gravar(get().produtos.filter((produto) => produto.id !== id), "exclusao");
        },

        // ATIVAR OU DESATIVAR
        alternarStatus: (id) => {
          gravar(get().produtos.map((produto) => produto.id === id ? { ...produto, ativo: produto.ativo === false } : produto), "status");
        },
      };
    },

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

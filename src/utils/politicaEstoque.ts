import { quantidadeInteira, quantidadeValida, regrasQuantidade, unidadeProduto, formatarQuantidade } from "./regrasComerciais";
import type { ConfiguracaoEstoque, Empresa } from "../types/Empresa";
import type { Produto } from "../types/Produto";
import type { Categoria } from "../types/Categoria";

export const estoquePadrao: ConfiguracaoEstoque = {
  ocultarIndisponiveis: false,
  indisponiveisNoFinal: false,
  exibirQuantidade: false,
  mensagemIndisponivel: "Produto indisponível",
  acaoIndisponivel: "bloquear",
};

export function obterConfiguracaoEstoque(config?: Partial<ConfiguracaoEstoque>): ConfiguracaoEstoque {
  return {
    ocultarIndisponiveis: config?.ocultarIndisponiveis === true,
    indisponiveisNoFinal: config?.indisponiveisNoFinal === true,
    exibirQuantidade: config?.exibirQuantidade === true,
    mensagemIndisponivel: typeof config?.mensagemIndisponivel === "string" && config.mensagemIndisponivel.trim()
      ? config.mensagemIndisponivel.trim().slice(0, 100) : estoquePadrao.mensagemIndisponivel,
    acaoIndisponivel: config?.acaoIndisponivel === "consultar" || config?.acaoIndisponivel === "orcamento"
      ? config.acaoIndisponivel : "bloquear",
  };
}

// Limite em múltiplos do incremento, respeitando o mínimo comercial.
export function limiteEstoque(produto?: Produto): number {
  if (!produto || produto.disponivelVenda === false || !Number.isFinite(produto.estoque)) return 0;
  const { minimo, incremento } = regrasQuantidade(produto);
  const estoque = Math.floor(produto.estoque * 1000 + 0.0000001);
  const passo = quantidadeInteira(incremento);
  const limite = Math.floor(estoque / passo) * passo / 1000;
  return Number.isSafeInteger(estoque) && limite >= minimo ? limite : 0;
}

export function disponivelParaVenda(produto?: Produto): boolean {
  return limiteEstoque(produto) > 0;
}

export function produtoPublicado(produto: Produto, categoriasAtivas: ReadonlySet<string>): boolean {
  return produto.ativo !== false && produto.disponivelEcommerce !== false && categoriasAtivas.has(produto.categoria);
}

export function produtoVisivel(produto: Produto, categoriasAtivas: ReadonlySet<string>, config: ConfiguracaoEstoque): boolean {
  return produtoPublicado(produto, categoriasAtivas) && (!config.ocultarIndisponiveis || disponivelParaVenda(produto));
}

// Partição estável: mantém a ordenação escolhida, ranking inteligente e ordem manual dentro de cada grupo.
export function ordenarDisponibilidade<T extends Produto>(produtos: readonly T[], config: ConfiguracaoEstoque): T[] {
  if (!config.indisponiveisNoFinal) return [...produtos];
  const disponiveis: T[] = [], indisponiveis: T[] = [];
  for (const produto of produtos) (disponivelParaVenda(produto) ? disponiveis : indisponiveis).push(produto);
  return [...disponiveis, ...indisponiveis];
}

export function textoEstoque(produto: Produto, config: ConfiguracaoEstoque): string {
  if (!disponivelParaVenda(produto)) return config.mensagemIndisponivel;
  const quantidade = limiteEstoque(produto);
  return config.exibirQuantidade
    ? `${formatarQuantidade(quantidade)} ${unidadeProduto(produto)} em estoque`
    : "Disponível em estoque";
}

export function linkConsultaEstoque(produto: Produto, empresa: Empresa, config: ConfiguracaoEstoque, linkProduto?: string): string | undefined {
  if (disponivelParaVenda(produto) || config.ocultarIndisponiveis || config.acaoIndisponivel === "bloquear") return undefined;
  const telefone = empresa.whatsapp.trim();
  if (!/^\d{12,15}$/.test(telefone)) return undefined;
  const texto = config.acaoIndisponivel === "orcamento"
    ? "Olá! Gostaria de solicitar um orçamento para este produto, sujeito à disponibilidade:"
    : "Olá! Gostaria de consultar a disponibilidade deste produto:";
  const mensagem = [texto, produto.nome, `Código: ${produto.codigo}`, linkProduto || ""].filter(Boolean).join("\n");
  return `https://wa.me/${telefone}?text=${encodeURIComponent(mensagem)}`;
}

export interface ItemEstoque {
  produto: Produto;
  quantidade: number;
}

export interface SituacaoItemEstoque {
  limite: number;
  minimo: number;
  incremento: number;
  precoSobConsulta: boolean;
  mensagem: string | null;
}

// Não remove nada do carrinho: o visitante pode revisar e remover os itens afetados.
export function validarItensEstoque(itens: readonly ItemEstoque[], produtos: readonly Produto[], categorias: readonly Categoria[]): Map<number, SituacaoItemEstoque> {
  const ativos = new Set(categorias.filter((c) => c.ativo).map((c) => c.slug));
  const porId = new Map(produtos.map((p) => [p.id, p]));
  return new Map<number, SituacaoItemEstoque>(itens.map((item) => {
    const atual = porId.get(item.produto.id);
    if (!atual || !produtoPublicado(atual, ativos)) return [item.produto.id, { limite: 0, ...regrasQuantidade(atual), precoSobConsulta: true, mensagem: "Produto não está mais disponível no catálogo. Remova-o do carrinho." }];
    const limite = limiteEstoque(atual);
    if (!limite) return [item.produto.id, { limite: 0, ...regrasQuantidade(atual), precoSobConsulta: true, mensagem: "Produto indisponível. Remova-o para continuar." }];
    const regras = regrasQuantidade(atual);
    const precoSobConsulta = atual.precoSobConsulta === true;
    if (!quantidadeValida(atual, item.quantidade) || item.quantidade > limite) {
      return [item.produto.id, { limite, ...regras, precoSobConsulta, mensagem: "Quantidade acima do estoque atual ou inválida. Ajuste para continuar." }];
    }
    return [item.produto.id, { limite, ...regras, precoSobConsulta, mensagem: null }];
  }));
}

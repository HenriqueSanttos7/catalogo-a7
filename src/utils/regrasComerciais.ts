import type { ConfiguracaoComercial } from "../types/Empresa";
import type { Produto } from "../types/Produto";

export const comercialPadrao: ConfiguracaoComercial = {
  exibirUnidade: false,
  valorMinimoPedido: 0,
  mensagemPrecoConsulta: "Preço sob consulta",
};

export function obterConfiguracaoComercial(config?: Partial<ConfiguracaoComercial>): ConfiguracaoComercial {
  return {
    exibirUnidade: config?.exibirUnidade === true,
    valorMinimoPedido: typeof config?.valorMinimoPedido === "number" && Number.isSafeInteger(Math.round(config.valorMinimoPedido * 100)) && config.valorMinimoPedido >= 0
      ? Math.round(config.valorMinimoPedido * 100) / 100 : 0,
    mensagemPrecoConsulta: config?.mensagemPrecoConsulta?.trim().slice(0, 100) || comercialPadrao.mensagemPrecoConsulta,
  };
}

const ESCALA = 1000;
export function quantidadeInteira(valor: number): number {
  const escalado = Math.round(valor * ESCALA);
  return Number.isSafeInteger(escalado) && Math.abs(valor * ESCALA - escalado) < 0.000001 ? escalado : NaN;
}

export function regrasValidas(minimo: number, incremento: number): boolean {
  const m = quantidadeInteira(minimo), i = quantidadeInteira(incremento);
  return m > 0 && i > 0 && m >= i && m % i === 0;
}

export function regrasQuantidade(produto?: Produto) {
  const minimo = produto?.quantidadeMinima ?? 1;
  const incremento = produto?.incrementoQuantidade ?? 1;
  return regrasValidas(minimo, incremento) ? { minimo, incremento } : { minimo: 1, incremento: 1 };
}

export function quantidadeValida(produto: Produto, quantidade: number): boolean {
  const { minimo, incremento } = regrasQuantidade(produto);
  return quantidadeInteira(quantidade) >= quantidadeInteira(minimo)
    && quantidadeInteira(quantidade) % quantidadeInteira(incremento) === 0;
}

export function somarQuantidade(a: number, b: number) {
  return (quantidadeInteira(a) + quantidadeInteira(b)) / ESCALA;
}

export function ajustarQuantidade(valor: number, minimo: number, incremento: number, limite: number): number {
  if (!regrasValidas(minimo, incremento) || limite < minimo) return 0;
  const passo = quantidadeInteira(incremento);
  const desejado = Number.isFinite(valor) ? Math.round(valor * ESCALA) : quantidadeInteira(minimo);
  return Math.min(quantidadeInteira(limite), Math.max(quantidadeInteira(minimo), Math.floor(desejado / passo) * passo)) / ESCALA;
}

export function unidadeProduto(produto: Produto) {
  return produto.unidade?.trim() || "UN";
}

export function formatarQuantidade(valor: number) {
  return valor.toLocaleString("pt-BR", { maximumFractionDigits: 3 });
}

export function quantidadeComUnidade(produto: Produto, quantidade: number, exibirUnidade: boolean) {
  const { minimo, incremento } = regrasQuantidade(produto);
  return formatarQuantidade(quantidade) + (exibirUnidade || minimo !== 1 || incremento !== 1 ? " " + unidadeProduto(produto) : "");
}

export function totalLinhaCentavos(preco: number, quantidade: number) {
  return Math.round(Math.round(preco * 100) * quantidadeInteira(quantidade) / ESCALA);
}

export function subtotalEstimado(itens: readonly { produto: Produto; quantidade: number }[], exibirPrecos: boolean): number | null {
  if (!exibirPrecos || itens.some(({ produto }) => produto.precoSobConsulta || !Number.isFinite(produto.preco) || produto.preco < 0)) return null;
  const centavos = itens.reduce((total, item) => total + totalLinhaCentavos(item.produto.preco, item.quantidade), 0);
  return Number.isSafeInteger(centavos) ? centavos / 100 : null;
}

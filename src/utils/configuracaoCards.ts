import type { ConfiguracaoCards } from "../types/Empresa";

export const cardsPadrao: ConfiguracaoCards = {
  marca: true,
  codigo: true,
  estoque: true,
  preco: true,
  precoAntigo: true,
  formaPagamento: true,
  crediario: true,
  promocaoSite: true,
};

export function obterConfiguracaoCards(configuracao?: Partial<ConfiguracaoCards>): ConfiguracaoCards {
  return { ...cardsPadrao, ...configuracao };
}

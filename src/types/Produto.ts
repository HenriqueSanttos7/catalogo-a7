// Interface para representar um produto
export interface Produto {
  id: number;
  codigo: string;
  nome: string;
  marca: string;
  descricao: string;

  preco: number;
  precoAntigo?: number;
  precoCrediario?: number;
  formaPagamento?: string;
  promocaoSite?: boolean;
  novidade?: boolean;

  estoque: number;
  categoria: string;
  imagem: string;
  destaque: boolean;
  imagens?: string[];
  especificacoes?: Record<string, string>;
  ativo?: boolean;

  codigoBarras?: string;
  referencia?: string;
  unidade?: string;
  fabricante?: string;

  disponivelEcommerce?: boolean;
  disponivelVenda?: boolean;
  permiteEntrega?: boolean;
  emPromocao?: boolean;
}

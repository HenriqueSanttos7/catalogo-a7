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
}

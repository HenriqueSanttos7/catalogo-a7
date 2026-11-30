export interface Produto {
  id: number;
  codigo: string;
  nome: string;
  marca: string;
  descricao: string;
  preco: number;
  estoque: number;
  categoria: string;
  imagem: string;
  destaque: boolean;
}

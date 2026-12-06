// Interface para representar uma categoria de produtos
export interface Categoria {
  id: number;
  nome: string;
  slug: string;
  imagem: string;
  tipoVisual: "imagem" | "icone";
  icone: string;
  ativo: boolean;
  ordem: number;
}

export interface Vitrine {
  id: number;
  titulo: string;
  subtitulo?: string;

  tipo: "destaques" | "novidades" | "promocoes" | "categoria" | "personalizada";

  categoria?: string;
  produtosIds?: number[];

  link?: string;
  limite: number;
  ativo: boolean;
  ordem: number;
}

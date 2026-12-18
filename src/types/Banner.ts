export interface Banner {
  id: number;
  titulo: string;
  subtitulo: string;
  imagemDesktop: string;
  imagemMobile: string;
  textoBotao: string;
  link: string;
  // Opcionais para manter a compatibilidade com banners já cadastrados.
  somenteImagem?: boolean;
  bannerClicavel?: boolean;
  ativo: boolean;
  ordem: number;
}

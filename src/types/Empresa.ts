export interface ConfiguracaoComercial {
  exibirUnidade: boolean;
  valorMinimoPedido: number;
  mensagemPrecoConsulta: string;
}

export interface ConfiguracaoEstoque {
  ocultarIndisponiveis: boolean;
  indisponiveisNoFinal: boolean;
  exibirQuantidade: boolean;
  mensagemIndisponivel: string;
  acaoIndisponivel: "bloquear" | "consultar" | "orcamento";
}

export interface ConfiguracaoSeo {
  nomeSite: string;
  tituloInicio: string;
  descricao: string;
  imagemCompartilhamento: string;
  dominioPublico: string;
  permitirIndexacao: boolean;
}

export interface PaginasInstitucionais {
  sobre: string;
  privacidade: string;
  termos: string;
}

export interface ConfiguracaoModoDark {
  herdarCores: boolean;
  primary: string;
  primaryHover: string;
  secondary: string;
  destaque: string;
  background: string;
  surface: string;
  raised: string;
  border: string;
  foreground: string;
  muted: string;
}

export interface ConfiguracaoCards {
  marca: boolean;
  codigo: boolean;
  estoque: boolean;
  preco: boolean;
  precoAntigo: boolean;
  formaPagamento: boolean;
  crediario: boolean;
  promocaoSite: boolean;
}

export interface Empresa {
  id: number;
  nome: string;
  descricao: string;
  segmento: string;
  logo: string;

  identidadeVisual: {
    primary: string;
    primaryHover: string;
    secondary: string;
    background: string;
    foreground: string;
    fonte: string;
  };

  // Opcional: mantém compatibilidade com empresas cadastradas antes do modo dark.
  modoDark?: Partial<ConfiguracaoModoDark>;

  paginasInstitucionais?: Partial<PaginasInstitucionais>;

  seo?: Partial<ConfiguracaoSeo>;
  estoque?: Partial<ConfiguracaoEstoque>;
  comercial?: Partial<ConfiguracaoComercial>;

  telefone: string;
  whatsapp: string;
  email: string;
  endereco: string;
  horarioFuncionamento: string;

  redesSociais: {
    instagram?: string;
    facebook?: string;
  };

  permiteEntrega: boolean;
  permiteRetirada: boolean;
  formasPagamento: string[];

  frete: {
    exibirAviso: boolean;
    freteGratis: boolean;
    valorMinimo: number;
    mensagem: string;
  };

  funcionalidades: {
    exibirPrecos: boolean;
    carrinho: boolean;
    favoritos: boolean;
    pedidosWhatsApp: boolean;
    novidades: boolean;
    destaques: boolean;
    login: boolean;
  };

  // Opcional para configuração já persistida antes desta funcionalidade.
  cardsProduto?: Partial<ConfiguracaoCards>;

  modalidade: "catalogo" | "orcamento" | "cardapio";
}

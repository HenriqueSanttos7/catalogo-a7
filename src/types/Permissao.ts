export const permissoesDisponiveis = [
  { id: "visao_geral", nome: "Visualizar visão geral" },
  { id: "produtos_visualizar", nome: "Visualizar produtos" },
  { id: "produtos_editar", nome: "Cadastrar e editar produtos" },
  { id: "produtos_precos", nome: "Alterar preços e promoções" },
  { id: "categorias", nome: "Gerenciar categorias" },
  { id: "banners", nome: "Gerenciar banners" },
  { id: "vitrines", nome: "Gerenciar vitrines" },
  { id: "identidade_visual", nome: "Alterar identidade visual" },
  { id: "configurar_comercial", nome: "Configurar regras comerciais" },
  { id: "configurar_estoque", nome: "Configurar exibição e regras de estoque" },
  { id: "seo", nome: "Configurar SEO e compartilhamento" },
  { id: "empresa", nome: "Alterar dados da empresa" },
  { id: "funcionalidades", nome: "Configurar funcionalidades" },
  { id: "pagamentos", nome: "Configurar pagamentos" },
  { id: "entrega", nome: "Configurar entrega e frete" },
  { id: "clientes", nome: "Gerenciar clientes" },
  { id: "historico_visualizar", nome: "Consultar histórico de atividades" },
  { id: "usuarios", nome: "Gerenciar usuários" },
  { id: "permissoes", nome: "Gerenciar permissões" },
] as const;

export type Permissao = (typeof permissoesDisponiveis)[number]["id"];

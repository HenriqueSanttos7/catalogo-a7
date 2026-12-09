import type { Empresa } from "../types/Empresa";

export const empresa: Empresa = {
  id: 1,
  nome: "Catálogo A7",
  descricao:
    "Explore nossos produtos e monte seu pedido de forma simples e prática.",
  segmento: "Varejo",

  logo: "/catalogo-a7.svg",

  // IDENTIDADE VISUAL
  identidadeVisual: {
    primary: "#002872",
    primaryHover: "#001f5b",
    secondary: "#38A3DB",
    background: "#E9EDF7",
    foreground: "#26343D",
    fonte: '"Google Sans", Arial, sans-serif',
  },

  // CONTATOS
  telefone: "(92) 98182-6512",
  whatsapp: "5592981826512",
  email: "contato@siahonline.com.br",

  endereco:
    "Av. Prof. Cláudio Portinho, 365, Japiim\nEliza Miranda Mall, Bloco C\nSalas 105, 106 e 107\nManaus-AM, CEP 69077-738",

  horarioFuncionamento: "Segunda a sexta\nDas 8h às 17:30h",

  // REDES SOCIAIS
  redesSociais: {
    instagram: "",
    facebook: "",
  },

  // RECEBIMENTO
  permiteEntrega: true,
  permiteRetirada: true,

  // PAGAMENTOS
  formasPagamento: [
    "PIX",
    "Dinheiro",
    "Cartão de crédito",
    "Cartão de débito",
    "Crediário",
  ],

  // FRETE
  frete: {
    exibirAviso: true,
    freteGratis: true,
    valorMinimo: 550,
    mensagem: "Frete grátis em compras acima de",
  },

  // FUNCIONALIDADES
  funcionalidades: {
    exibirPrecos: true,
    carrinho: true,
    favoritos: true,
    pedidosWhatsApp: true,
    novidades: true,
    destaques: true,
    login: false,
  },

  // MODALIDADE DO SISTEMA
  modalidade: "catalogo",
};

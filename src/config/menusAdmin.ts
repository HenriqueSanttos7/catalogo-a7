import {
  LayoutDashboard,
  Building2,
  Palette,
  SlidersHorizontal,
  CreditCard,
  Truck,
  Package,
  Images,
  LayoutGrid,
  UsersRound,
  UserRound,
  ShieldCheck,
  History,
  Boxes,
  Scale,
  Globe,
} from "lucide-react";

import type { Permissao } from "../types/Permissao";

export const menusAdmin = [
  {
    nome: "Visão geral",
    rota: "/admin",
    permissao: "visao_geral",
    icone: LayoutDashboard,
  },
  {
    nome: "Minha empresa",
    rota: "/admin/empresa",
    permissao: "empresa",
    icone: Building2,
  },

  {
    nome: "Aparência",
    rota: "/admin/aparencia",
    permissao: "identidade_visual",
    icone: Palette,
  },
  {
    nome: "SEO e divulgação",
    rota: "/admin/seo",
    permissao: "seo",
    icone: Globe,
  },
  {
    nome: "Banners",
    rota: "/admin/banners",
    permissao: "banners",
    icone: Images,
  },
  {
    nome: "Vitrines",
    rota: "/admin/vitrines",
    permissao: "vitrines",
    icone: LayoutGrid,
  },
  {
    nome: "Categorias",
    rota: "/admin/categorias",
    permissao: "categorias",
    icone: LayoutGrid,
  },
  {
    nome: "Produtos",
    rota: "/admin/produtos",
    permissao: "produtos_visualizar",
    icone: Package,
  },
  {
    nome: "Estoque",
    rota: "/admin/estoque",
    permissao: "configurar_estoque",
    icone: Boxes,
  },
  {
    nome: "Regras comerciais",
    rota: "/admin/comercial",
    permissao: "configurar_comercial",
    icone: Scale,
  },
  {
    nome: "Funcionalidades",
    rota: "/admin/funcionalidades",
    permissao: "funcionalidades",
    icone: SlidersHorizontal,
  },
  {
    nome: "Pagamentos",
    rota: "/admin/pagamentos",
    permissao: "pagamentos",
    icone: CreditCard,
  },
  {
    nome: "Entrega e frete",
    rota: "/admin/entrega",
    permissao: "entrega",
    icone: Truck,
  },
  {
    nome: "Clientes",
    rota: "/admin/clientes",
    permissao: "clientes",
    icone: UserRound,
  },
  {
    nome: "Histórico de atividades",
    rota: "/admin/historico",
    permissao: "historico_visualizar",
    icone: History,
  },
  {
    nome: "Usuários",
    rota: "/admin/usuarios",
    permissao: "usuarios",
    icone: UsersRound,
  },
  {
    nome: "Permissões",
    rota: "/admin/permissoes",
    permissao: "permissoes",
    icone: ShieldCheck,
  },
] satisfies { nome: string; rota: string; icone: typeof LayoutDashboard; permissao: Permissao }[];


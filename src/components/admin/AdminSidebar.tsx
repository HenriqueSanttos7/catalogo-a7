import {
  LayoutDashboard,
  Building2,
  Palette,
  SlidersHorizontal,
  CreditCard,
  Truck,
  ExternalLink,
  Package,
  Images,
  LayoutGrid,
  UsersRound,
  ShieldCheck,
} from "lucide-react";

import { NavLink, Link } from "react-router-dom";

const menus = [
  {
    nome: "Visão geral",
    rota: "/admin",
    icone: LayoutDashboard,
  },
  {
    nome: "Minha empresa",
    rota: "/admin/empresa",
    icone: Building2,
  },

  {
    nome: "Aparência",
    rota: "/admin/aparencia",
    icone: Palette,
  },
  {
    nome: "Banners",
    rota: "/admin/banners",
    icone: Images,
  },
  {
    nome: "Vitrines",
    rota: "/admin/vitrines",
    icone: LayoutGrid,
  },
  {
    nome: "Categorias",
    rota: "/admin/categorias",
    icone: LayoutGrid,
  },
  {
    nome: "Produtos",
    rota: "/admin/produtos",
    icone: Package,
  },
  {
    nome: "Funcionalidades",
    rota: "/admin/funcionalidades",
    icone: SlidersHorizontal,
  },
  {
    nome: "Pagamentos",
    rota: "/admin/pagamentos",
    icone: CreditCard,
  },
  {
    nome: "Entrega e frete",
    rota: "/admin/entrega",
    icone: Truck,
  },
  {
    nome: "Usuários",
    rota: "/admin/usuarios",
    icone: UsersRound,
  },
  {
    nome: "Permissões",
    rota: "/admin/permissoes",
    icone: ShieldCheck,
  },
];

interface AdminSidebarProps {
  aoNavegar?: () => void;
}

export default function AdminSidebar({ aoNavegar }: AdminSidebarProps) {
  return (
    <aside className="flex h-full w-64 flex-col overflow-y-auto border-r border-gray-200 bg-white p-4">
      <div className="mb-8 px-3 py-4">
        <h1 className="text-xl font-bold text-primary">A7 Admin</h1>

        <p className="mt-1 text-xs text-gray-500">Painel administrativo</p>
      </div>

      <p className="mb-3 px-3 text-[10px] font-semibold tracking-widest text-gray-400">
        GERENCIAMENTO
      </p>

      <nav className="flex flex-1 flex-col gap-1">
        {menus.map((menu) => {
          const Icone = menu.icone;

          return (
            <NavLink
              key={menu.rota}
              to={menu.rota}
              end={menu.rota === "/admin"}
              onClick={aoNavegar}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${isActive ? "bg-primary/10 font-semibold text-primary" : "text-gray-600 hover:bg-gray-100"}`
              }
            >
              <Icone
                size={19}
                strokeWidth={1.7}
              />

              {menu.nome}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-gray-200 pt-4">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-600 hover:bg-gray-100"
        >
          <ExternalLink size={19} />
          Ver catálogo
        </Link>
      </div>
    </aside>
  );
}

import { ExternalLink } from "lucide-react";
import { NavLink, Link } from "react-router-dom";
import { menusAdmin } from "../../config/menusAdmin";
import { useAcessoAdmin } from "../../hooks/useAcessoAdmin";

interface AdminSidebarProps {
  aoNavegar?: () => void;
  recolhido?: boolean;
}

export default function AdminSidebar({ aoNavegar, recolhido = false }: AdminSidebarProps) {
  const { pode } = useAcessoAdmin();

  return (
    <aside className={`flex h-full flex-col overflow-x-hidden overflow-y-auto border-r border-gray-200 bg-white transition-[width] duration-200 ease-out motion-reduce:transition-none ${recolhido ? "w-20 p-2" : "w-64 p-4"}`}>
      <div className={`${recolhido ? "mb-6 flex justify-center py-4" : "mb-8 px-3 py-4"}`}>
        <h1 className="whitespace-nowrap text-xl font-bold text-primary" title={recolhido ? "A7 Admin" : undefined}>{recolhido ? "A7" : "A7 Admin"}</h1>
        {!recolhido && <p className="mt-1 text-xs text-gray-500">Painel administrativo</p>}
      </div>

      {!recolhido && <p className="mb-3 px-3 text-[10px] font-semibold tracking-widest text-gray-400">
        GERENCIAMENTO
      </p>}

      <nav aria-label="Menu administrativo" className="flex flex-1 flex-col gap-1">
        {menusAdmin.filter((menu) => pode(menu.permissao)).map((menu) => {
          const Icone = menu.icone;

          return (
            <NavLink
              key={menu.rota}
              to={menu.rota}
              end={menu.rota === "/admin"}
              onClick={aoNavegar}
              title={recolhido ? menu.nome : undefined}
              aria-label={menu.nome}
              className={({ isActive }) =>
                `flex min-h-11 items-center rounded-xl py-3 text-sm transition-colors ${recolhido ? "justify-center px-2" : "gap-3 px-3"} ${isActive ? "bg-primary/10 font-semibold text-primary" : "text-gray-600 hover:bg-gray-100"}`
              }
            >
              <Icone
                size={19}
                strokeWidth={1.7}
                className="shrink-0"
                aria-hidden="true"
              />

              {!recolhido && <span className="whitespace-nowrap">{menu.nome}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-gray-200 pt-4">
        <Link
          to="/"
          title={recolhido ? "Ver catálogo" : undefined}
          aria-label="Ver catálogo"
          className={`flex items-center rounded-xl py-3 text-sm text-gray-600 hover:bg-gray-100 ${recolhido ? "justify-center px-2" : "gap-3 px-3"}`}
        >
          <ExternalLink size={19} className="shrink-0" aria-hidden="true" />
          {!recolhido && <span className="whitespace-nowrap">Ver catálogo</span>}
        </Link>
      </div>
    </aside>
  );
}

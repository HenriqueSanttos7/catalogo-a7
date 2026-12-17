import { useState } from "react";
import { Menu, X, CircleUserRound } from "lucide-react";
import { Outlet, useNavigate } from "react-router-dom";

import AdminSidebar from "../components/admin/AdminSidebar";
import { useEmpresaStore } from "../stores/empresaStore";
import { useAuthStore } from "../stores/authStore";
import { useAcessoAdmin } from "../hooks/useAcessoAdmin";
import { perfisUsuario } from "../types/Usuario";

export default function AdminLayout() {
  const [menuAberto, setMenuAberto] = useState(false);

  const empresa = useEmpresaStore((state) => state.configuracoes);
  const logout = useAuthStore((state) => state.logout);
  const usuario = useAuthStore((state) => state.usuario);
  const navigate = useNavigate();
  const { perfil } = useAcessoAdmin();

  function sair() {
    logout();
    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* SIDEBAR DESKTOP */}
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <AdminSidebar />
      </div>

      {/* SIDEBAR MOBILE */}
      {menuAberto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setMenuAberto(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />

          <div className="relative h-full w-fit">
            <AdminSidebar aoNavegar={() => setMenuAberto(false)} />

            <button
              type="button"
              aria-label="Fechar menu"
              onClick={() => setMenuAberto(false)}
              className="absolute -right-12 top-4 rounded-full bg-white p-2"
            >
              <X size={22} />
            </button>
          </div>
        </div>
      )}

      <div className="lg:ml-64">
        {/* HEADER ADMIN */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white/85 px-4 backdrop-blur-lg md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Abrir menu"
              onClick={() => setMenuAberto(true)}
              className="lg:hidden"
            >
              <Menu size={24} />
            </button>

            <span className="text-sm font-medium">Painel administrativo</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-gray-500 sm:block">
              {usuario?.nome ?? empresa.nome}
              {perfil && <span className="ml-2 text-xs text-primary">{perfisUsuario[perfil]}</span>}
            </span>

            <button
              type="button"
              onClick={sair}
              aria-label="Sair do painel administrativo"
              title={usuario?.nome}
              className="rounded-full text-primary transition-opacity hover:opacity-70"
            >
              <CircleUserRound
                size={27}
                strokeWidth={1.5}
              />
            </button>
          </div>
        </header>

        {/* CONTEÚDO DAS PÁGINAS */}
        <main className="mx-auto max-w-6xl p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

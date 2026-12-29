import { useState } from "react";
import { Menu, X, CircleUserRound, LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import AdminSidebar from "../components/admin/AdminSidebar";
import BotaoTema from "../components/ui/BotaoTema";
import { useEmpresaStore } from "../stores/empresaStore";
import { useAuthStore } from "../stores/authStore";
import { useAcessoAdmin } from "../hooks/useAcessoAdmin";
import { perfisUsuario } from "../types/Usuario";

export interface AdminLayoutContext {
  larguraTotalProdutos: boolean;
  alternarLarguraProdutos: () => void;
}

const CHAVE_MENU = "catalogo-a7-admin-menu-recolhido";
const CHAVE_LARGURA = "catalogo-a7-admin-produtos-largura-total";

function lerPreferencia(chave: string) {
  try { return window.localStorage.getItem(chave) === "1"; }
  catch { return false; }
}

function salvarPreferencia(chave: string, valor: boolean) {
  try { window.localStorage.setItem(chave, valor ? "1" : "0"); }
  catch { /* Continua funcionando durante a sessão. */ }
}

export default function AdminLayout() {
  const [menuAberto, setMenuAberto] = useState(false);
  const [menuRecolhido, setMenuRecolhido] = useState(() => lerPreferencia(CHAVE_MENU));
  const [larguraTotalProdutos, setLarguraTotalProdutos] = useState(() => lerPreferencia(CHAVE_LARGURA));
  const { pathname } = useLocation();
  const paginaProdutos = pathname.replace(/\/+$/, "") === "/admin/produtos";
  const larguraAmpla = paginaProdutos && larguraTotalProdutos;

  function alternarMenuDesktop() {
    const proximo = !menuRecolhido;
    setMenuRecolhido(proximo);
    salvarPreferencia(CHAVE_MENU, proximo);
  }

  function alternarLarguraProdutos() {
    const proximo = !larguraTotalProdutos;
    setLarguraTotalProdutos(proximo);
    salvarPreferencia(CHAVE_LARGURA, proximo);
  }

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
      <div id="admin-menu-desktop" className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <AdminSidebar recolhido={menuRecolhido} />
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

      <div className={`min-w-0 transition-[margin-left] duration-200 ease-out motion-reduce:transition-none ${menuRecolhido ? "lg:ml-20" : "lg:ml-64"}`}>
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

            <button
              type="button"
              aria-controls="admin-menu-desktop"
              aria-expanded={!menuRecolhido}
              aria-label={menuRecolhido ? "Expandir menu lateral" : "Recolher menu lateral"}
              title={menuRecolhido ? "Expandir menu lateral" : "Recolher menu lateral"}
              onClick={alternarMenuDesktop}
              className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary lg:flex"
            >
              {menuRecolhido ? <PanelLeftOpen size={20} aria-hidden="true" /> : <PanelLeftClose size={20} aria-hidden="true" />}
            </button>

            <span className="text-sm font-medium">Painel administrativo</span>
          </div>

          <div className="flex items-center gap-3">
            <BotaoTema />
            <span className="hidden text-sm text-gray-500 sm:block">
              {usuario?.nome ?? empresa.nome}
              {perfil && <span className="ml-2 text-xs text-primary">{perfisUsuario[perfil]}</span>}
            </span>

            <CircleUserRound size={27} strokeWidth={1.5} className="hidden shrink-0 text-primary sm:block" aria-hidden="true" />
            <button
              type="button"
              onClick={sair}
              aria-label="Sair do painel administrativo"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={18} />
              Sair
            </button>
          </div>
        </header>

        {/* CONTEÚDO DAS PÁGINAS */}
        <main className={`mx-auto w-full min-w-0 ${larguraAmpla ? "max-w-6xl p-4 md:p-8 lg:max-w-none lg:p-4" : "max-w-6xl p-4 md:p-8"}`}>
          <Outlet context={{ larguraTotalProdutos, alternarLarguraProdutos } satisfies AdminLayoutContext} />
        </main>
      </div>
    </div>
  );
}

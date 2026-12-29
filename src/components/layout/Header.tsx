import { useCallback, useEffect, useRef, useState } from "react";
import {
  Search,
  ShoppingCart,
  X,
  UserRound,
  House,
  LayoutGrid,
  LogOut,
  ChevronDown,
} from "lucide-react"; //ICONES
import { Link, NavLink, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { useEmpresaStore } from "../../stores/empresaStore";
import { useCarrinhoStore } from "../../stores/carrinhoStore";
import { useFuncionalidades } from "../../hooks/useFuncionalidades";
import { useAuthStore } from "../../stores/authStore";

import MiniCarrinho from "../cart/MiniCarrinho";
import FavoritosHeader from "./FavoritosHeader";
import BotaoTema from "../ui/BotaoTema";
import PesquisaProdutos from "./PesquisaProdutos";
import MenuCategorias from "./MenuCategorias";
import "./headerAnimacoes.css";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);
  const [perfilAberto, setPerfilAberto] = useState(false);
  const perfilRef = useRef<HTMLDivElement>(null);

  const empresa = useEmpresaStore((state) => state.configuracoes);
  const funcionalidades = useFuncionalidades();
  const usuario = useAuthStore((state) => state.usuario);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);

  const cancelarFechamento = useCallback(() => {
    if (menuTimer.current !== null) {
      clearTimeout(menuTimer.current);
      menuTimer.current = null;
    }
  }, []);

  const fecharCategorias = useCallback(() => {
    cancelarFechamento();
    setMenuOpen(false);
  }, [cancelarFechamento]);

  function abrirCategorias() {
    cancelarFechamento();
    setMenuOpen(true);
    setSearchOpen(false);
    setPerfilAberto(false);
  }

  const fecharCategoriasComDelay = useCallback(() => {
    cancelarFechamento();
    menuTimer.current = setTimeout(() => {
      menuTimer.current = null;
      setMenuOpen(false);
    }, 250);
  }, [cancelarFechamento]);

  useEffect(() => cancelarFechamento, [cancelarFechamento]);

  useEffect(() => {
    if (!perfilAberto) return;
    function fecharFora(event: PointerEvent) {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest("[data-a7-perfil-toggle]") || perfilRef.current?.contains(event.target) || event.target.closest("[data-a7-perfil-mobile]")) return;
      setPerfilAberto(false);
    }
    function tecla(event: KeyboardEvent) {
      if (event.key === "Escape") setPerfilAberto(false);
    }
    document.addEventListener("pointerdown", fecharFora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fecharFora);
      document.removeEventListener("keydown", tecla);
    };
  }, [perfilAberto]);

  function sairDaConta() {
    logout();
    setPerfilAberto(false);
    toast.success("Você saiu da sua conta.");
    navigate("/", { replace: true });
  }

  const navegacao = [
    { nome: "Todos os Produtos", rota: "/produtos" },
    { nome: "Novidades", rota: "/novidades" },
    { nome: "Destaques", rota: "/destaques" },
  ];

  const linksVisiveis = navegacao.filter((link) => {
    if (link.rota === "/novidades") {
      return funcionalidades.novidades;
    }

    if (link.rota === "/destaques") {
      return funcionalidades.destaques;
    }

    return true;
  });

  // QUANTIDADE TOTAL DE ITENS NO CARRINHO
  const totalItens = useCarrinhoStore((state) => state.itens.length);

  return (
    <>
      <header className="a7-header sticky top-0 z-50 border-b border-gray-200/50">
        {/* Camada independente: o menu também pode desfocar o conteúdo da página. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-white/80 backdrop-blur-lg" />
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid h-20 grid-cols-[1fr_auto_1fr] items-center">
            {/* MENU MOBILE */}
            <button
              type="button"
              className="lg:hidden justify-self-start"
              data-menu-categorias
              aria-controls="menu-categorias"
              onClick={() => {
                cancelarFechamento();
                setMenuOpen((prev) => !prev);
                setSearchOpen(false);
                setPerfilAberto(false);
              }}
              aria-label={menuOpen ? "Fechar categorias" : "Abrir categorias"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <X
                  size={24}
                  strokeWidth={2}
                />
              ) : (
                <div className="flex h-6 w-6 flex-col justify-center gap-1.25">
                  <span className="h-0.5 w-5 rounded-full bg-current" />
                  <span className="h-0.5 w-3 rounded-full bg-current" />
                  <span className="h-0.5 w-4 rounded-full bg-current" />
                </div>
              )}
            </button>

            {/* LOGO DO CATÁLOGO */}
            <a
              href="/"
              className="flex items-center gap-3 justify-self-center lg:justify-self-start"
            >
              {empresa.logo && (
                <img
                  src={empresa.logo}
                  alt={empresa.nome}
                  className="block h-10 w-10 shrink-0 object-contain"
                />
              )}
              <span className="whitespace-nowrap text-xl font-extrabold tracking-tight text-primary">
                {empresa.nome}
              </span>
            </a>

            {/* NAVEGAÇÃO DESKTOP */}
            <nav className="hidden items-center gap-8 lg:flex">
              <button
                type="button"
                data-menu-categorias
                aria-controls="menu-categorias"
                aria-expanded={menuOpen}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") abrirCategorias();
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse") fecharCategoriasComDelay();
                }}
                onFocus={cancelarFechamento}
                onClick={(event) => {
                  if (event.detail === 0 && menuOpen) {
                    fecharCategorias();
                  } else {
                    abrirCategorias();
                  }
                }}
                className={`nav-link flex items-center gap-1 text-base font-medium transition-colors ${menuOpen ? "text-primary" : ""}`}
              >
                Categorias
                <ChevronDown size={15} className={`transition-transform duration-200 motion-reduce:transition-none ${menuOpen ? "rotate-180" : ""}`} />
              </button>

              {linksVisiveis.map((item) => (
                <Link
                  key={item.rota}
                  to={item.rota}
                  onClick={() => { fecharCategorias(); setSearchOpen(false); setPerfilAberto(false); }}
                  className="nav-link text-base font-medium"
                >
                  {item.nome}
                </Link>
              ))}
            </nav>

            {/* ÍCONES DE AÇÃO */}
            <div className="hidden md:flex items-center justify-self-end gap-3 lg:gap-4">
              <div className="hidden lg:block"><BotaoTema /></div>
              {/* PESQUISA */}
              <button
                type="button"
                onClick={() => {
                  setSearchOpen((prev) => !prev);
                  fecharCategorias();
                  setPerfilAberto(false);
                }}
                data-a7-pesquisa-toggle
                aria-label={searchOpen ? "Fechar pesquisa" : "Abrir pesquisa"}
                aria-expanded={searchOpen}
                className="a7-header-action transition-colors hover:text-primary"
              >
                {searchOpen ? (
                  <X
                    size={24}
                    strokeWidth={2}
                  />
                ) : (
                  <Search
                    size={24}
                    strokeWidth={2}
                  />
                )}
              </button>

              {/* FAVORITOS DESKTOP */}
              {funcionalidades.favoritos && <FavoritosHeader />}

              {/* CARRINHO */}
              {funcionalidades.carrinho && (
                <button
                  type="button"
                  onClick={() => {
                    setCarrinhoAberto(true);
                    setSearchOpen(false);
                    fecharCategorias();
                    setPerfilAberto(false);
                  }}
                  aria-label={`Abrir carrinho com ${totalItens} itens`}
                  aria-haspopup="dialog"
                  aria-expanded={carrinhoAberto}
                  className="a7-header-action relative transition-colors hover:text-primary"
                >
                  <ShoppingCart
                    size={24}
                    strokeWidth={2}
                  />

                  {totalItens > 0 && (
                    <span
                      key={totalItens}
                      className="cart-bump absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white"
                    >
                      {totalItens > 99 ? "99+" : totalItens}
                    </span>
                  )}
                </button>
              )}

              {/* USUÁRIO */}
              {funcionalidades.login && (
                <div ref={perfilRef} className="relative">
                  {isAuthenticated && usuario ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPerfilAberto((valor) => !valor);
                        setSearchOpen(false);
                        fecharCategorias();
                      }}
                      data-a7-perfil-toggle
                      aria-label="Abrir perfil"
                      aria-haspopup="dialog"
                      aria-expanded={perfilAberto}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors hover:bg-primary/15"
                    >
                      <UserRound
                        size={22}
                        strokeWidth={2}
                      />
                    </button>
                  ) : (
                    <Link
                      to="/login"
                      aria-label="Entrar na conta"
                      className="a7-header-action relative transition-colors hover:text-primary"
                    >
                      <UserRound
                        size={24}
                        strokeWidth={2}
                      />
                    </Link>
                  )}

                  {perfilAberto && isAuthenticated && usuario && (
                    <div
                      role="dialog"
                      aria-label="Perfil atual"
                      className="a7-header-popover absolute right-0 top-14 w-72 overflow-hidden rounded-2xl border border-gray-100 bg-white p-2 shadow-[0_18px_50px_rgba(31,55,89,0.18)]"
                    >
                      <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                          {usuario.nome.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#26343d]">
                            {usuario.nome}
                          </p>
                          <p className="truncate text-xs text-gray-500">
                            {usuario.email}
                          </p>
                        </div>
                      </div>

                      {usuario.perfil === "cliente" && (
                        <Link to="/minha-conta" onClick={() => setPerfilAberto(false)} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-primary hover:bg-primary/10">
                          <UserRound size={18} /> Minha conta
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={sairDaConta}
                        className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                      >
                        <LogOut size={18} />
                        Sair da conta
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* FAVORITOS MOBILE */}
            {funcionalidades.favoritos && (
              <FavoritosHeader className="justify-self-end md:hidden" />
            )}
          </div>

          {/* CAMPO DE PESQUISA EXPANSÍVEL */}
          {searchOpen && (
            <div className="a7-header-search">
              <div className="a7-header-search-content min-h-0">
                <PesquisaProdutos onFechar={() => setSearchOpen(false)} />
              </div>
            </div>
          )}
        </div>

        {/* MENU DE CATEGORIAS FLUTUANTE */}
        {menuOpen && (
          <MenuCategorias
            fechar={fecharCategorias}
            aoEntrar={cancelarFechamento}
            aoSair={fecharCategoriasComDelay}
          />
        )}

        {/* MINI CARRINHO */}
        {funcionalidades.carrinho && (
          <MiniCarrinho
            aberto={carrinhoAberto}
            fechar={() => setCarrinhoAberto(false)}
          />
        )}
      </header>

      {/* BARRA FLUTUANTE MOBILE */}
      <nav
        aria-label="Navegação mobile"
        className="mobile-nav a7-header-mobile-nav fixed inset-x-4 bottom-4 z-50 flex items-center justify-around rounded-full border border-white/70 bg-white/75 px-2 py-3 shadow-xl backdrop-blur-xl md:hidden"
      >
        {/* INÍCIO */}
        <NavLink
          to="/"
          end
          onClick={() => { setSearchOpen(false); fecharCategorias(); setPerfilAberto(false); }}
          className="mobile-nav-item"
        >
          <House
            size={23}
            strokeWidth={2}
          />
          <span>Início</span>
        </NavLink>

        {/* TODOS OS PRODUTOS */}
        <NavLink
          to="/produtos"
          onClick={() => {
            setSearchOpen(false);
            fecharCategorias();
          }}
          className="mobile-nav-item"
        >
          <LayoutGrid
            size={23}
            strokeWidth={1.6}
          />

          <span className="text-center leading-tight">Produtos</span>
        </NavLink>

        {/* PESQUISA */}
        <button
          type="button"
          data-a7-pesquisa-toggle
          aria-expanded={searchOpen}
          onClick={() => {
            setSearchOpen((prev) => !prev);
            fecharCategorias();
            setPerfilAberto(false);
          }}
          className={`mobile-nav-item ${searchOpen ? "mobile-nav-active" : ""}`}
        >
          {searchOpen ? (
            <X
              size={23}
              strokeWidth={1.6}
            />
          ) : (
            <Search
              size={23}
              strokeWidth={1.6}
            />
          )}

          <span>Buscar</span>
        </button>

        {/* CARRINHO */}
        {funcionalidades.carrinho && (
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={carrinhoAberto}
            onClick={() => {
              setCarrinhoAberto(true);
              setSearchOpen(false);
              fecharCategorias();
              setPerfilAberto(false);
            }}
            className="mobile-nav-item"
          >
            <div className="relative">
              <ShoppingCart
                size={23}
                strokeWidth={1.6}
              />

              {totalItens > 0 && (
                <span
                  key={totalItens}
                  className="cart-bump absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-white"
                >
                  {totalItens > 99 ? "99+" : totalItens}
                </span>
              )}
            </div>

            <span>Carrinho</span>
          </button>
        )}

        {/* PERFIL */}
        {funcionalidades.login &&
          (isAuthenticated && usuario ? (
            <button
              type="button"
              data-a7-perfil-toggle
              aria-label="Minha conta"
              aria-haspopup="dialog"
              aria-expanded={perfilAberto}
              onClick={() => {
                setPerfilAberto((valor) => !valor);
                setSearchOpen(false);
                fecharCategorias();
              }}
              className="mobile-nav-item"
            >
              <UserRound
                size={23}
                strokeWidth={1.6}
              />
              <span>Perfil</span>
            </button>
          ) : (
            <Link
              to="/login"
              aria-label="Minha conta"
              className="mobile-nav-item"
            >
              <UserRound
                size={23}
                strokeWidth={1.6}
              />
              <span>Perfil</span>
            </Link>
          ))}
      </nav>

      {perfilAberto && isAuthenticated && usuario && (
        <>
          <button
            type="button"
            aria-label="Fechar perfil"
            onClick={() => setPerfilAberto(false)}
            className="a7-header-fade fixed inset-0 z-[55] bg-black/20 backdrop-blur-[2px] md:hidden"
          />
          <div
            role="dialog"
            data-a7-perfil-mobile
            aria-label="Perfil atual"
            className="a7-header-sheet fixed bottom-24 left-4 right-4 z-[60] mx-auto max-w-sm rounded-2xl border border-gray-100 bg-white p-2 shadow-[0_18px_50px_rgba(31,55,89,0.22)] md:hidden"
          >
            <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                {usuario.nome.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#26343d]">
                  {usuario.nome}
                </p>
                <p className="truncate text-xs text-gray-500">
                  {usuario.email}
                </p>
              </div>
            </div>

            {usuario.perfil === "cliente" && (
              <Link to="/minha-conta" onClick={() => setPerfilAberto(false)} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-primary hover:bg-primary/10">
                <UserRound size={18} /> Minha conta
              </Link>
            )}
            <button
              type="button"
              onClick={sairDaConta}
              className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut size={18} />
              Sair da conta
            </button>
          </div>
        </>
      )}
    </>
  );
}

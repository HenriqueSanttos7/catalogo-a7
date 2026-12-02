import { useState } from "react";
import { Search, ShoppingCart, X, UserRound } from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

import { useCarrinhoStore } from "../../stores/carrinhoStore";
import MiniCarrinho from "../cart/MiniCarrinho";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);

  const navegacao = [
    { nome: "Categorias", rota: "/categorias" },
    { nome: "Todos os Produtos", rota: "/produtos" },
    { nome: "Novidades", rota: "/novidades" },
    { nome: "Destaques", rota: "/destaques" },
  ];

  // QUANTIDADE TOTAL DE ITENS NO CARRINHO
  const totalItens = useCarrinhoStore((state) => state.itens.reduce((total, item) => total + item.quantidade, 0));

  // PESQUISA GLOBAL DE PRODUTOS
  function pesquisarProdutos() {
    const termo = busca.trim();

    if (!termo) return;

    navigate(`/produtos?busca=${encodeURIComponent(termo)}`);

    setSearchOpen(false);
    setMenuOpen(false);
    setBusca("");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/50 bg-white/80 backdrop-blur-lg">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="grid h-20 grid-cols-[1fr_auto_1fr] items-center">
          {/* MENU MOBILE */}
          <button
            type="button"
            className="justify-self-start lg:hidden"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setSearchOpen(false);
            }}
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <X size={24} strokeWidth={2} />
            ) : (
              <div className="flex h-6 w-6 flex-col justify-center gap-[5px]">
                <span className="h-[2px] w-5 rounded-full bg-current" />
                <span className="h-[2px] w-3 rounded-full bg-current" />
                <span className="h-[2px] w-4 rounded-full bg-current" />
              </div>
            )}
          </button>

          {/* LOGO DO CATÁLOGO */}
          <a href="/" className="flex items-center gap-3 justify-self-center lg:justify-self-start">
            <img src="/catalogo-a7-2.svg" alt="Catálogo A7" className="h-10 w-auto" />

            <span className="whitespace-nowrap text-xl font-extrabold tracking-tight text-primary">Catálogo A7</span>
          </a>

          {/* NAVEGAÇÃO DESKTOP */}
          <nav className="hidden items-center gap-8 lg:flex">
            {navegacao.map((item) => (
              <Link key={item.rota} to={item.rota} className="nav-link text-sm font-medium">
                {item.nome}
              </Link>
            ))}
          </nav>

          {/* ÍCONES DE AÇÃO */}
          <div className="flex items-center justify-self-end gap-3 md:gap-5">
            {/* PESQUISA */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                setMenuOpen(false);
              }}
              aria-label={searchOpen ? "Fechar pesquisa" : "Abrir pesquisa"}
              aria-expanded={searchOpen}
              className="transition-colors hover:text-primary"
            >
              {searchOpen ? <X size={24} strokeWidth={2} /> : <Search size={24} strokeWidth={2} />}
            </button>

            {/* USUÁRIO */}
            <button type="button" aria-label="Abrir perfil" className="relative transition-colors hover:text-primary">
              <UserRound size={24} strokeWidth={2} />
            </button>

            {/* CARRINHO */}
            <button
              type="button"
              onClick={() => {
                setCarrinhoAberto(true);
                setSearchOpen(false);
                setMenuOpen(false);
              }}
              aria-label={`Abrir carrinho com ${totalItens} itens`}
              aria-haspopup="dialog"
              aria-expanded={carrinhoAberto}
              className="relative transition-colors hover:text-primary"
            >
              <ShoppingCart size={24} strokeWidth={1.5} />

              {totalItens > 0 && (
                <span key={totalItens} className="cart-bump absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                  {totalItens > 99 ? "99+" : totalItens}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* CAMPO DE PESQUISA EXPANSÍVEL */}
        {searchOpen && (
          <div className="pb-4">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                pesquisarProdutos();
              }}
              className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white/80 px-4 py-3"
            >
              <Search size={20} strokeWidth={1.5} className="shrink-0 text-gray-400" />

              <input autoFocus type="search" placeholder="Buscar por nome, código ou marca..." aria-label="Buscar produtos" value={busca} onChange={(event) => setBusca(event.target.value)} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />

              <button type="submit" disabled={!busca.trim()} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50">
                Buscar
              </button>
            </form>
          </div>
        )}
      </div>

      {/* NAVEGAÇÃO MOBILE */}
      {menuOpen && (
        <nav className="border-t border-gray-100 bg-white p-4 lg:hidden">
          {navegacao.map((item) => (
            <Link key={item.rota} to={item.rota} onClick={() => setMenuOpen(false)} className="block w-full rounded-lg px-4 py-3 text-left text-sm transition-colors hover:bg-gray-50">
              {item.nome}
            </Link>
          ))}
        </nav>
      )}

      {/* MINI CARRINHO */}
      <MiniCarrinho aberto={carrinhoAberto} fechar={() => setCarrinhoAberto(false)} />
    </header>
  );
}

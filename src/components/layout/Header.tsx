import { useState } from "react";
import { Search, ShoppingCart, X, UserRound } from "lucide-react";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const navegacao = ["Categorias", "Produtos", "Novidades", "Destaques"];

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/50 bg-white/75 backdrop-blur-lg">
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
              <button key={item} type="button" className="text-x font-medium transition-colors hover:text-primary">
                {item}
              </button>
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
            <button 
              type="button" 
              aria-label="Abrir perfil" 
              className="relative transition-colors hover:text-primary"
            >
              <UserRound size={24} strokeWidth={2} />
            </button>

            {/* CARRINHO */}
            <button
              type="button" 
              aria-label="Abrir carrinho" 
              className="relative transition-colors hover:text-primary"
            >
              <ShoppingCart size={24} strokeWidth={2} />
            </button>
            
    
          </div>
        </div>

        {/* CAMPO DE PESQUISA EXPANSÍVEL */}
        {searchOpen && (
          <div className="pb-4">
            <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
              <Search size={20} strokeWidth={2} className="text-gray-400" />

              <input autoFocus type="search" placeholder="Buscar por nome, código ou referência..." aria-label="Buscar produtos" className="w-full bg-transparent text-sm outline-none" />
            </div>
          </div>
        )}
      </div>

      {/* NAVEGAÇÃO MOBILE */}
      {menuOpen && (
        <nav className="border-t border-gray-100 bg-white p-4 lg:hidden">
          {navegacao.map((item) => (
            <button
              key={item} 
              type="button" 
              onClick={() => setMenuOpen(false)} 
              className="block w-full rounded-lg px-4 py-3 text-left text-sm transition-colors hover:bg-gray-50">
              {item}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}

import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";

import { useCategoriasStore } from "../../stores/categoriasStore";
import ImagemCategoria from "../catalog/ImagemCategoria";
import BotaoTema from "../ui/BotaoTema";

interface MenuCategoriasProps {
  fechar: () => void;
  aoEntrar: () => void;
  aoSair: () => void;
}

export default function MenuCategorias({ fechar, aoEntrar, aoSair }: MenuCategoriasProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const categorias = useCategoriasStore((state) => state.categorias)
    .filter((categoria) => categoria.ativo)
    .sort((a, b) => a.ordem - b.ordem);

  useEffect(() => {
    function cliqueFora(event: PointerEvent) {
      if (!(event.target instanceof Element)) return;
      if (!menuRef.current?.contains(event.target) && !event.target.closest("[data-menu-categorias]")) fechar();
    }
    function teclado(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const devolverFoco = menuRef.current?.contains(document.activeElement);
        fechar();
        if (devolverFoco) {
          const botao = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-menu-categorias]"))
            .find((elemento) => elemento.getClientRects().length > 0);
          botao?.focus();
        }
      }
    }
    document.addEventListener("pointerdown", cliqueFora);
    document.addEventListener("keydown", teclado);
    return () => {
      document.removeEventListener("pointerdown", cliqueFora);
      document.removeEventListener("keydown", teclado);
    };
  }, [fechar]);

  return (
    <div
      ref={menuRef}
      id="menu-categorias"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") aoEntrar();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && window.matchMedia("(min-width: 1024px)").matches) {
          if (!menuRef.current?.contains(document.activeElement)) aoSair();
        }
      }}
      onFocusCapture={aoEntrar}
      onBlurCapture={(event) => {
        if (event.relatedTarget instanceof Node && menuRef.current?.contains(event.relatedTarget)) return;
        if (window.matchMedia("(min-width: 1024px)").matches && !menuRef.current?.matches(":hover")) aoSair();
      }}
      className="absolute inset-x-0 top-full z-50 mx-auto max-w-5xl px-4 pt-3"
    >
      <section
        aria-label="Categorias"
        className="a7-header-popover max-h-[70dvh] overflow-y-auto overscroll-contain rounded-2xl border border-gray-200/60 bg-white/80 p-4 shadow-xl backdrop-blur-xl md:p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Categorias</h2>
          <button type="button" onClick={fechar} aria-label="Fechar categorias" className="a7-header-action rounded-full p-2 transition-colors hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:gap-3 lg:grid-cols-6">
          {categorias.map((categoria) => (
            <Link
              key={categoria.id}
              to={`/categoria/${categoria.slug}`}
              onClick={fechar}
              className="a7-header-category group flex min-w-0 flex-col items-center gap-2 rounded-xl p-2 transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ImagemCategoria categoria={categoria} className="w-full max-w-28" />
              <span className="w-full break-words text-center text-xs font-medium transition-colors group-hover:text-primary md:text-sm">{categoria.nome}</span>
            </Link>
          ))}
        </div>

        {categorias.length === 0 && <p className="py-6 text-center text-sm text-gray-500">Nenhuma categoria disponível.</p>}

        <div className="mt-4 border-t border-gray-100 pt-4 lg:hidden">
          <BotaoTema comTexto className="w-full !justify-start !rounded-xl" />
        </div>
      </section>
    </div>
  );
}

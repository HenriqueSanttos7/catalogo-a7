import { useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import ProdutoCard from "./ProdutoCard";
import type { Produto } from "../../types/Produto";

interface CarrosselProdutosProps {
  titulo: string;
  subtitulo?: string;
  produtos: Produto[];
  link?: string;
}

function obterQuantidade() {
  if (window.innerWidth >= 1024) return 5;
  if (window.innerWidth >= 768) return 3;
  return 2;
}

function observarTela(callback: () => void) {
  window.addEventListener("resize", callback);

  return () => window.removeEventListener("resize", callback);
}

export default function CarrosselProdutos(props: CarrosselProdutosProps) {
  const quantidade = useSyncExternalStore(
    observarTela,
    obterQuantidade,
    () => 5
  );

  if (props.produtos.length === 0) return null;

  return (
    <Carrossel
      key={quantidade}
      {...props}
      quantidade={quantidade}
    />
  );
}

function Carrossel({
  titulo,
  subtitulo,
  produtos,
  link,
  quantidade,
}: CarrosselProdutosProps & { quantidade: number }) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [pagina, setPagina] = useState(0);

  const totalPaginas = Math.ceil(produtos.length / quantidade);

  const paginas = Array.from({ length: totalPaginas }, (_, index) =>
    produtos.slice(index * quantidade, (index + 1) * quantidade)
  );

  function navegar(destino: number) {
    const container = containerRef.current;

    if (!container) return;

    const proximaPagina = Math.max(0, Math.min(destino, totalPaginas - 1));

    container.scrollTo({
      left: proximaPagina * container.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  const paginaAtual = Math.min(pagina, totalPaginas - 1);

  return (
    <section className="min-w-0 space-y-5">
      {/* CABEÇALHO */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
            {titulo}
          </h2>

          {subtitulo && (
            <p className="mt-1 text-xs text-gray-500 md:text-sm">{subtitulo}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {link && (
            <Link
              to={link}
              className="mr-2 hidden items-center gap-2 text-sm font-medium text-primary hover:underline sm:flex"
            >
              Ver todos
              <ArrowRight size={16} />
            </Link>
          )}

          {totalPaginas > 1 && (
            <>
              <button
                type="button"
                aria-label="Produtos anteriores"
                disabled={paginaAtual === 0}
                onClick={() => navegar(paginaAtual - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white disabled:pointer-events-none disabled:opacity-30 md:h-10 md:w-10"
              >
                <ChevronLeft
                  size={22}
                  strokeWidth={1.7}
                />
              </button>

              <button
                type="button"
                aria-label="Próximos produtos"
                disabled={paginaAtual >= totalPaginas - 1}
                onClick={() => navegar(paginaAtual + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white disabled:pointer-events-none disabled:opacity-30 md:h-10 md:w-10"
              >
                <ChevronRight
                  size={22}
                  strokeWidth={1.7}
                />
              </button>
            </>
          )}
        </div>
      </div>

      {/* CARROSSEL */}
      <div
        ref={containerRef}
        onScroll={(e) => {
          const elemento = e.currentTarget;

          if (elemento.clientWidth > 0) {
            setPagina(Math.round(elemento.scrollLeft / elemento.clientWidth));
          }
        }}
        className="carrossel-produtos flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {paginas.map((grupo, index) => (
          <div
            key={index}
            className="grid w-full shrink-0 snap-start snap-always grid-cols-2 gap-3 pb-3 pt-2 md:grid-cols-3 md:gap-4 lg:grid-cols-5"
          >
            {grupo.map((produto) => (
              <ProdutoCard
                key={produto.id}
                produto={produto}
              />
            ))}
          </div>
        ))}
      </div>

      {/* INDICADORES */}
      {totalPaginas > 1 && (
        <div className="flex justify-center gap-2">
          {paginas.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Ir para grupo ${index + 1}`}
              aria-current={paginaAtual === index ? "true" : undefined}
              onClick={() => navegar(index)}
              className={`h-2 rounded-full transition-all duration-300 ${paginaAtual === index ? "w-6 bg-primary" : "w-2 bg-gray-300 hover:bg-primary/50"}`}
            />
          ))}
        </div>
      )}

      {/* LINK MOBILE */}
      {link && (
        <Link
          to={link}
          className="flex items-center justify-center gap-2 text-sm font-medium text-primary sm:hidden"
        >
          Ver todos
          <ArrowRight size={16} />
        </Link>
      )}
    </section>
  );
}

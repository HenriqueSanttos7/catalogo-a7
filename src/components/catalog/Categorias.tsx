import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useCategoriasStore } from "../../stores/categoriasStore";
import ImagemCategoria from "./ImagemCategoria";

export default function Categorias() {
  const categoriasSalvas = useCategoriasStore((state) => state.categorias);
  const categorias = categoriasSalvas
    .filter((categoria) => categoria.ativo)
    .sort((a, b) => a.ordem - b.ordem);

  return (
    <section className="mt-10">
      {/* TÍTULO DA SEÇÃO */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold md:text-2xl">
          Explore por categorias
        </h2>

        <Link
          to="/categorias"
          className="flex items-center gap-2 text-sm font-medium text-primary-hover"
        >
          Ver todas
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* LISTA DE CATEGORIAS */}
      <div className="flex gap-5 overflow-x-auto pt-2 pb-4 scrollbar-width:none [&::-webkit-scrollbar]:hidden md:justify-between md:gap-8">
        {categorias.map((categoria) => (
          <Link
            key={categoria.id}
            to={`/categoria/${categoria.slug}`}
            className="group flex shrink-0 flex-col items-center gap-3 transition-transform duration-300 ease-out hover:-translate-y-1 motion-reduce:hover:translate-y-0 motion-reduce:transition-none"
          >
            <div className="h-24 w-24 overflow-hidden rounded-full bg-gray-100 md:h-32 md:w-32">
              <ImagemCategoria
                categoria={categoria}
                circular
                className="w-24 md:w-32"
              />
            </div>

            <span className="text-sm font-medium transition-colors group-hover:text-primary">
              {categoria.nome}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

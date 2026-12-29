import { Link } from "react-router-dom";
import { ChevronRight, ArrowRight } from "lucide-react";

import { useCategoriasStore } from "../stores/categoriasStore";
import ImagemCategoria from "../components/catalog/ImagemCategoria";

export default function TodasCategorias() {
  const categoriasSalvas = useCategoriasStore((state) => state.categorias);

  const categorias = categoriasSalvas
    .filter((categoria) => categoria.ativo)
    .sort((a, b) => a.ordem - b.ordem);

  return (
    <section className="pb-8">
      {/* CAMINHO DE NAVEGAÇÃO */}
      <div className="mb-6 flex items-center gap-2 text-xs text-gray-500">
        <Link
          to="/"
          className="hover:text-primary"
        >
          Início
        </Link>

        <ChevronRight size={14} />

        <span>Categorias</span>
      </div>

      {/* CABEÇALHO */}
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
        Todas as categorias
      </h1>

      <p className="mt-2 text-sm text-gray-500">
        Encontre os produtos por categoria.
      </p>

      {/* GRADE DE CATEGORIAS */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 lg:gap-4">
        {categorias.map((categoria) => (
          <Link
            key={categoria.id}
            to={`/categoria/${categoria.slug}`}
            className="card-hover group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-300 hover:border-primary/40 hover:shadow-md"
          >
            {/* IMAGEM OU ÍCONE */}
            <div className="overflow-hidden p-2">
              <ImagemCategoria
                categoria={categoria}
                className="w-full"
              />
            </div>

            {/* NOME DA CATEGORIA */}
            <div className="flex flex-1 items-center justify-between gap-2 px-3 pb-3 pt-1">
              <h2 className="min-w-0 text-sm font-medium transition-colors group-hover:text-primary">
                {categoria.nome}
              </h2>

              <ArrowRight
                size={16}
                strokeWidth={1.5}
                className="shrink-0 text-gray-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

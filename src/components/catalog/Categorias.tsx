import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { categorias } from "../../mocks/categorias";

export default function Categorias() {
  return (
    <section className="mt-10">
      {/* TÍTULO DA SEÇÃO */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold md:text-2xl">Explore por categorias</h2>

        <Link to="/categorias" className="flex items-center gap-2 text-sm font-medium text-primary-hover">
          Ver todas
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* LISTA DE CATEGORIAS */}
      <div className="flex gap-5 overflow-x-auto pb-4 md:justify-between md:gap-8">
        {categorias.map((categoria) => (
          <Link key={categoria.id} to={`/categoria/${categoria.slug}`} className="group flex shrink-0 flex-col items-center gap-3 transition-transform duration-300 ease-out hover:-translate-y-1 motion-reduce:transform-none motion-reduce:transition-none">
            <div className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:transform-none motion-reduce:transition-none">
              <img src={categoria.imagem} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110" />
            </div>

            <span className="text-sm font-medium transition-colors group-hover:text-primary">{categoria.nome}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}


import { Link } from 'react-router-dom'
import { ChevronRight, ArrowRight } from 'lucide-react'
import { categorias } from '../mocks/categorias'

export default function TodasCategorias() {
    return (
        <section className="pb-8">

            {/* CAMINHO DE NAVEGAÇÃO */}
            <div className="mb-6 flex items-center gap-2 text-xs text-gray-500">
                <Link to="/" className="hover:text-primary">
                    Início
                </Link>

                <ChevronRight size={14} />

                <span>Categorias</span>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Todas as categorias
            </h1>

            <p className="mt-2 text-sm text-gray-500">
                Encontre os produtos por categoria.
            </p>

            {/* GRADE DE CATEGORIAS */}
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6">

                {categorias.map(categoria => (
                    <Link
                        key={categoria.id}
                        to={`/categoria/${categoria.slug}`}
                        className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-lg"
                    >

                        <div className="aspect-square overflow-hidden">
                            <img
                                src={categoria.imagem}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                        </div>

                        <div className="flex items-center justify-between gap-2 p-4">

                            <h2 className="text-sm font-medium md:text-lg">
                                {categoria.nome}
                            </h2>

                            <ArrowRight
                                size={20}
                                strokeWidth={1.5}
                                className="shrink-0 transition-transform group-hover:translate-x-1"
                            />

                        </div>

                    </Link>
                ))}

            </div>

        </section>
    )
}

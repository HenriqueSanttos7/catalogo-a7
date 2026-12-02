import type { Produto } from '../../types/Produto'
import { produtos } from '../../mocks/produtos'
import ProdutoCard from './ProdutoCard'

interface ProdutosSemelhantesProps {
    produtoAtual: Produto
}

export default function ProdutosSemelhantes({
    produtoAtual,
}: ProdutosSemelhantesProps) {

    // FILTRAR PRODUTOS DA MESMA CATEGORIA
    const semelhantes = produtos
        .filter(produto =>
            produto.categoria === produtoAtual.categoria &&
            produto.id !== produtoAtual.id
        )
        .slice(0, 4)

    // OCULTAR SEÇÃO CASO NÃO EXISTAM PRODUTOS
    if (semelhantes.length === 0) {
        return null
    }

    return (
        <section className="mt-12">

            {/* TÍTULO DA SEÇÃO */}
            <div className="mb-6">

                <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
                    Produtos semelhantes
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Confira outros produtos que podem interessar a você.
                </p>

            </div>

            {/* GRADE DE PRODUTOS */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">

                {semelhantes.map(produto => (
                    <ProdutoCard
                        key={produto.id}
                        produto={produto}
                    />
                ))}

            </div>

        </section>
    )
}
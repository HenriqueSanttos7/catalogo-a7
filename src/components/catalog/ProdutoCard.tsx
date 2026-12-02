
import { ShoppingCart } from 'lucide-react'
import type { Produto } from '../../types/Produto'
import { useCarrinhoStore } from '../../stores/carrinhoStore'
import { Link } from 'react-router-dom'

interface ProdutoCardProps {
    produto: Produto
}

export default function ProdutoCard({ produto }: ProdutoCardProps) {

    // FORMATAÇÃO MONETÁRIA
    function formatarPreco(valor: number) {
        return valor.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        })
    }

    // VERIFICA SE EXISTE DESCONTO
    const temDesconto =
        produto.precoAntigo !== undefined &&
        produto.precoAntigo > produto.preco

    // ADICIONAR PRODUTO AO CARRINHO
    const adicionarProduto = useCarrinhoStore(
    state => state.adicionarProduto
)

    return (
        <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-300 hover:shadow-lg">

            {/* FAIXA PROMOCIONAL */}
            {produto.promocaoSite && (
                <div className="absolute inset-x-0 top-0 z-10 bg-primary-hover px-2 py-2 text-center text-[10px] font-semibold tracking-wide text-white md:text-xs">
                    OFERTA EXCLUSIVA SITE
                </div>
            )}

            {/* IMAGEM DO PRODUTO */}
            <Link to={`/produto/${produto.id}`}
                className="block aspect-square overflow-hidden bg-white p-4 pt-10">
              
                <img
                    src={produto.imagem}
                    alt={produto.nome}
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
            </Link>

            {/* INFORMAÇÕES DO PRODUTO */}
            <div className="flex flex-1 flex-col p-3 md:p-4">

                {/* MARCA E CÓDIGO */}
                <p className="text-[10px] uppercase tracking-wide text-gray-400 md:text-xs">
                    {produto.marca} · Cód. {produto.codigo}
                </p>

                {/* NOME DO PRODUTO */}
                <h3 className="mt-2 line-clamp-2 min-h-10 text-sm font-medium md:text-base">
                    <Link
                        to={`/produto/${produto.id}`}
                        className="transition-colors hover:text-primary-hover"
                    >
                        {produto.nome}
                    </Link>
                </h3>

                {/* DISPONIBILIDADE */}
                <p className={`mt-2 text-xs ${
                    produto.estoque > 0
                        ? 'text-green-600'
                        : 'text-red-500'
                }`}>
                    {produto.estoque > 0
                        ? 'Disponível em estoque'
                        : 'Indisponível'}
                </p>

                {/* ÁREA DE PREÇOS */}
                <div className="mt-auto pt-4">

                    {/* PREÇO ANTIGO */}
                    <div className="min-h-5">
                        {temDesconto && produto.precoAntigo !== undefined && (
                            <p className="text-xs text-gray-400">
                                De: <span className="line-through">
                                    {formatarPreco(produto.precoAntigo)}
                                </span>
                            </p>
                        )}
                    </div>

                    {/* PREÇO PRINCIPAL */}
                    <div className="flex flex-wrap items-baseline gap-x-2">

                        <p className="text-xl font-bold tracking-tight text-bluenavy md:text-2xl">
                            {formatarPreco(produto.preco)}
                        </p>

                        {produto.formaPagamento && (
                            <span className="text-xs font-medium text-bluenavy">
                                {produto.formaPagamento}
                            </span>
                        )}

                    </div>

                    {/* PREÇO NO CREDIÁRIO */}
                    <div className="mt-1 min-h-5">
                        {produto.precoCrediario !== undefined && (
                            <p className="text-xs text-gray-500">
                                <span className="font-medium text-foreground">
                                    {formatarPreco(produto.precoCrediario)}
                                </span>
                                {' '}no crediário
                            </p>
                        )}
                    </div>

                    {/* BOTÃO ADICIONAR */}
                    <button
                        type="button"
                        disabled={produto.estoque <= 0}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-2 py-3 text-xs font-medium text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                        onClick={() => adicionarProduto(produto)}
                    >
                        <ShoppingCart size={17} strokeWidth={1.5} />
                        Adicionar
                    </button>

                </div>

            </div>

        </article>
    )
}

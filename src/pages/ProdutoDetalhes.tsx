
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Heart, ShoppingCart, Minus, Plus, Truck, ChevronRight, Package } from 'lucide-react'

import { produtos } from '../mocks/produtos'
import ProdutosSemelhantes from '../components/catalog/ProdutosSemelhantes'

export default function ProdutoDetalhes() {

    const { id } = useParams()

    const [imagemAtual, setImagemAtual] = useState(0)
    const [quantidade, setQuantidade] = useState(1)
    const [favorito, setFavorito] = useState(false)

    const produto = produtos.find(
        item => String(item.id) === id
    )

    if (!produto) {
        return (
            <div className="py-20 text-center">
                <h2 className="text-2xl font-semibold">
                    Produto não encontrado
                </h2>

                <Link to="/" className="mt-4 inline-block text-primary">
                    Voltar ao catálogo
                </Link>
            </div>
        )
    }

    const imagens = produto.imagens?.length
        ? produto.imagens
        : [produto.imagem]

    function formatarPreco(valor: number) {
        return valor.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        })
    }

    return (
        <section className="pb-8">

            {/* CAMINHO DE NAVEGAÇÃO */}
            <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <Link to="/" className="hover:text-primary">
                    Início
                </Link>

                <ChevronRight size={14} />
                <span>Produtos</span>

                <ChevronRight size={14} />
                <span>{produto.nome}</span>

            </div>

            <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">

                {/* GALERIA DE IMAGENS */}
                <div className="min-w-0">

                    <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white">
                        
                        {/* FAVORITAR */}
                        <button
                            type="button"
                            aria-label={favorito ? 'Remover dos favoritos' : 'Favoritar produto'}
                            aria-pressed={favorito}
                            onClick={() => setFavorito(prev => !prev)}
                            className="absolute right-4 top-4 z-10 rounded-full border border-gray-200 bg-white p-3 transition-colors hover:border-red-400"
                        >
                            <Heart
                                size={24}
                                strokeWidth={1.5}
                                className={favorito
                                    ? 'fill-red-500 text-red-500'
                                    : 'text-gray-600'}
                            />
                        </button>

                        <img
                            src={imagens[imagemAtual]}
                            alt={produto.nome}
                            className="aspect-square w-full object-contain p-8 transition-transform duration-500 hover:scale-110"
                        />

                    </div>

                    {/* MINIATURAS */}
                    <div className="mt-4 flex gap-3 overflow-x-auto">

                        {imagens.map((imagem, index) => (
                            <button
                                key={index}
                                type="button"
                                aria-label={`Visualizar imagem ${index + 1}`}
                                onClick={() => setImagemAtual(index)}
                                className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-white p-2 transition-colors ${
                                    imagemAtual === index
                                        ? 'border-primary'
                                        : 'border-gray-200'
                                }`}
                            >
                                <img
                                    src={imagem}
                                    alt={`${produto.nome} - imagem ${index + 1}`}
                                    className="h-full w-full object-contain"
                                />
                            </button>
                        ))}

                    </div>

                </div>

                {/* INFORMAÇÕES DO PRODUTO */}
                <div>

                    {produto.promocaoSite && (
                        <span className="inline-block rounded-md bg-primary-hover px-3 py-2 text-xs font-medium text-white">
                            OFERTA EXCLUSIVA SITE
                        </span>
                    )}

                    <p className="mt-4 text-xs uppercase tracking-wider text-gray-400">
                        {produto.marca} · Cód. {produto.codigo}
                    </p>

                    <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-4xl">
                        {produto.nome}
                    </h1>

                    {/* ESTOQUE */}
                    <div className={`mt-4 flex items-center gap-2 text-sm ${
                        produto.estoque > 0
                            ? 'text-green-600'
                            : 'text-red-500'
                    }`}>

                        <Package size={18} strokeWidth={1.5} />

                        {produto.estoque > 0
                            ? 'Disponível em estoque'
                            : 'Produto indisponível'}

                    </div>

                    {/* INFORMAÇÕES DE FRETE */}
                        <div className="mt-5 flex items-center gap-2 border-t border-gray-200 pt-4 text-sm">

                            <Truck
                                size={20}
                                strokeWidth={1.5}
                                className="shrink-0 text-green-700"
                            />

                            <p className="text-gray-500">
                                <span className="font-bold text-green-700">
                                    Frete grátis*
                                </span>
                                {' '}em compras acima de{' '}
                                <strong>R$ 550,00</strong>
                            </p>

                        </div>

                    {/* PREÇOS */}
                    <div className="mt-6 border-y border-gray-200 py-6">

                        {produto.precoAntigo !== undefined &&
                            produto.precoAntigo > produto.preco && (
                                <p className="text-sm text-gray-400">
                                    De: <span className="line-through">
                                        {formatarPreco(produto.precoAntigo)}
                                    </span>
                                </p>
                            )}

                        <div className="flex flex-wrap items-baseline gap-2">

                            <p className="text-4xl font-bold tracking-tight text-bluenavy">
                                {formatarPreco(produto.preco)}
                            </p>

                            <span className="text-sm text-primary-hover">
                                {produto.formaPagamento}
                            </span>

                        </div>

                        {produto.precoCrediario !== undefined && (
                            <p className="mt-2 text-sm text-gray-500">
                                <strong>
                                    {formatarPreco(produto.precoCrediario)}
                                </strong>
                                {' '}no crediário
                            </p>
                        )}

                    </div>

                    {/* QUANTIDADE E CARRINHO */}
                    <div className="mt-6 flex flex-wrap gap-3">

                        <div className="flex items-center rounded-xl border border-gray-200 bg-white">

                            <button
                                type="button"
                                aria-label="Diminuir quantidade"
                                disabled={quantidade <= 1}
                                onClick={() => setQuantidade(prev => prev - 1)}
                                className="p-4 disabled:opacity-30"
                            >
                                <Minus size={18} />
                            </button>

                            <span className="min-w-8 text-center font-medium">
                                {quantidade}
                            </span>

                            <button
                                type="button"
                                aria-label="Aumentar quantidade"
                                disabled={quantidade >= produto.estoque}
                                onClick={() => setQuantidade(prev => prev + 1)}
                                className="p-4 disabled:opacity-30"
                            >
                                <Plus size={18} />
                            </button>

                        </div>


                        <button
                            type="button"
                            disabled={produto.estoque <= 0}
                            className="flex flex-1 items-center justify-center gap-3 rounded-xl bg-primary px-5 py-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
                        >
                            <ShoppingCart size={22} strokeWidth={1.5} />
                            Adicionar ao carrinho
                        </button>

                    </div>

                </div>

            </div>

            {/* DESCRIÇÃO */}
            <div className="mt-12 rounded-xl border border-gray-200 bg-white p-6 md:p-8">

                <h2 className="text-xl font-semibold">
                    Descrição do produto
                </h2>

                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-gray-600">
                    {produto.descricao}
                </p>

            </div>

            {/* ESPECIFICAÇÕES TÉCNICAS */}
            {produto.especificacoes && (
                <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 md:p-8">

                    <h2 className="mb-5 text-xl font-semibold">
                        Especificações técnicas
                    </h2>

                    <div className="overflow-hidden rounded-lg border border-gray-100">

                        {Object.entries(produto.especificacoes).map(([nome, valor]) => (
                            <div
                                key={nome}
                                className="grid grid-cols-2 gap-4 px-4 py-3 text-sm odd:bg-gray-50"
                            >
                                <span className="font-medium">{nome}</span>
                                <span className="text-gray-600">{valor}</span>
                            </div>
                        ))}

                    </div>

                </div>
            )}

            {/* PRODUTOS SEMELHANTES */}
            <ProdutosSemelhantes produtoAtual={produto} />

        </section>
    )
}


import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, ChevronRight, PackageSearch } from 'lucide-react'

import { produtos } from '../mocks/produtos'
import { categorias } from '../mocks/categorias'
import ProdutoCard from '../components/catalog/ProdutoCard'

interface ProdutosProps {
    modo?: 'todos' | 'novidades' | 'destaques'
}

export default function Produtos({
    modo = 'todos',
}: ProdutosProps) {

    const { slug } = useParams()
    const [searchParams, setSearchParams] = useSearchParams()

    // ESTADOS DOS FILTROS

    const busca = searchParams.get('busca') || ''
    function setBusca(valor: string) {
        setSearchParams(prev => {
            const parametros = new URLSearchParams(prev)

            if (valor) {
                parametros.set('busca', valor)
            } else {
                parametros.delete('busca')
            }

            return parametros
        }, { replace: true })
    }

    const [categoria, setCategoria] = useState(slug || '')
    const [marcas, setMarcas] = useState<string[]>([])
    const [somenteEstoque, setSomenteEstoque] = useState(false)
    const [ordenacao, setOrdenacao] = useState('relevancia')
    const [filtrosAbertos, setFiltrosAbertos] = useState(false)

    // IDENTIFICAR CATEGORIA ATUAL
    const categoriaAtual = categorias.find(
        item => item.slug === slug
    )

    // LISTAR MARCAS SEM REPETIÇÃO
    const marcasDisponiveis = [
        ...new Set(produtos.map(produto => produto.marca))
    ].sort()

    // SELECIONAR E REMOVER MARCAS
    function alternarMarca(marca: string) {
        setMarcas(prev =>
            prev.includes(marca)
                ? prev.filter(item => item !== marca)
                : [...prev, marca]
        )
    }

    // LIMPAR FILTROS
    function limparFiltros() {
        setBusca('')
        setCategoria(slug || '')
        setMarcas([])
        setSomenteEstoque(false)
        setOrdenacao('relevancia')
    }

    // NORMALIZAR TEXTO DA PESQUISA
    function normalizar(texto: string) {
        return texto
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim()
    }

    // FILTRAR PRODUTOS
    const produtosFiltrados = produtos.filter(produto => {

        const textoBusca = normalizar(busca)

        const correspondeBusca = normalizar(
            `${produto.nome} ${produto.codigo} ${produto.marca}`
        ).includes(textoBusca)

        const correspondeCategoria =
            !categoria || produto.categoria === categoria

        const correspondeMarca =
            marcas.length === 0 ||
            marcas.includes(produto.marca)

        const correspondeEstoque =
            !somenteEstoque || produto.estoque > 0

        const correspondeModo =
            modo === 'todos' ||
            (modo === 'destaques' && produto.destaque) ||
            (modo === 'novidades' && produto.novidade === true)

        return (
            correspondeBusca &&
            correspondeCategoria &&
            correspondeMarca &&
            correspondeEstoque &&
            correspondeModo
        )
    })

    // ORDENAR PRODUTOS
    const produtosOrdenados = [...produtosFiltrados].sort((a, b) => {

        switch (ordenacao) {

            case 'menor-preco':
                return a.preco - b.preco

            case 'maior-preco':
                return b.preco - a.preco

            case 'nome-az':
                return a.nome.localeCompare(b.nome, 'pt-BR')

            case 'nome-za':
                return b.nome.localeCompare(a.nome, 'pt-BR')

            default:
                return Number(b.destaque) - Number(a.destaque)
        }
    })

    return (
        <section className="pb-8">

            {/* CAMINHO DE NAVEGAÇÃO */}
            <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-gray-500">

                <Link to="/" className="hover:text-primary">
                    Início
                </Link>

                <ChevronRight size={14} />

                <Link to="/produtos" className="hover:text-primary">
                    Produtos
                </Link>

                {categoriaAtual && (
                    <>
                        <ChevronRight size={14} />
                        <span>{categoriaAtual.nome}</span>
                    </>
                )}

            </div>

            {/* TÍTULO DA PÁGINA */}
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                {modo === 'novidades'
                    ? 'Novidades'
                    : modo === 'destaques'
                        ? 'Produtos em destaque'
                        : categoriaAtual?.nome || 'Todos os produtos'}
            </h1>
            <p className="mt-2 text-sm text-gray-500">
                Explore nosso catálogo e encontre o que você precisa.
            </p>

            {/* BARRA DE PESQUISA */}
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">

                <Search
                    size={20}
                    strokeWidth={1.5}
                    className="text-gray-400"
                />

                <input
                    type="search"
                    aria-label="Pesquisar produtos"
                    placeholder="Buscar por nome, código ou marca..."
                    value={busca}
                    onChange={e => setBusca(e.target.value)}
                    className="w-full bg-transparent text-sm outline-none"
                />

            </div>

            {/* CONTROLES SUPERIORES */}
            <div className="my-6 flex flex-wrap items-center justify-between gap-3">

                <p className="text-sm text-gray-500">
                    {produtosOrdenados.length} produtos encontrados
                </p>

                <div className="flex flex-wrap items-center gap-3">

                    {/* BOTÃO FILTROS MOBILE */}
                    <button
                        type="button"
                        aria-expanded={filtrosAbertos}
                        onClick={() => setFiltrosAbertos(prev => !prev)}
                        className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm lg:hidden"
                    >
                        <SlidersHorizontal size={18} />
                        Filtros
                    </button>

                    {/* ORDENAÇÃO */}
                    <select
                        value={ordenacao}
                        onChange={e => setOrdenacao(e.target.value)}
                        aria-label="Ordenar produtos"
                        className="rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm outline-none"
                    >
                        <option value="relevancia">Relevância</option>
                        <option value="menor-preco">Menor preço</option>
                        <option value="maior-preco">Maior preço</option>
                        <option value="nome-az">Nome: A-Z</option>
                        <option value="nome-za">Nome: Z-A</option>
                    </select>

                </div>

            </div>

            {/* CONTEÚDO PRINCIPAL */}
            <div className="grid items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">

                {/* FILTROS */}
                <aside className={`rounded-xl border border-gray-200 bg-white p-5 ${
                    filtrosAbertos ? 'block' : 'hidden'
                } lg:block`}>

                    <div className="flex items-center justify-between gap-2">

                        <h2 className="font-semibold">
                            Filtros
                        </h2>

                        <button
                            type="button"
                            onClick={limparFiltros}
                            className="text-xs text-primary-hover hover:underline"
                        >
                            Limpar
                        </button>

                    </div>

                    {/* FILTRO DE CATEGORIAS */}
                    <div className="mt-5 border-t border-gray-100 pt-5">

                        <h3 className="mb-4 text-sm font-semibold">
                            Categorias
                        </h3>

                        <div className="space-y-3">

                            <label className="flex cursor-pointer items-center gap-2 text-sm">

                                <input
                                    type="radio"
                                    name="categoria"
                                    checked={categoria === ''}
                                    onChange={() => setCategoria('')}
                                    className="accent-primary"
                                />

                                Todas

                            </label>

                            {categorias.map(item => (
                                <label
                                    key={item.id}
                                    className="flex cursor-pointer items-center gap-2 text-sm"
                                >
                                    <input
                                        type="radio"
                                        name="categoria"
                                        checked={categoria === item.slug}
                                        onChange={() => setCategoria(item.slug)}
                                        className="accent-primary"
                                    />

                                    {item.nome}
                                </label>
                            ))}

                        </div>

                    </div>

                    {/* FILTRO DE MARCAS */}
                    <div className="mt-5 border-t border-gray-100 pt-5">

                        <h3 className="mb-4 text-sm font-semibold">
                            Marcas
                        </h3>

                        <div className="space-y-3">

                            {marcasDisponiveis.map(marca => (
                                <label
                                    key={marca}
                                    className="flex cursor-pointer items-center gap-2 text-sm"
                                >
                                    <input
                                        type="checkbox"
                                        checked={marcas.includes(marca)}
                                        onChange={() => alternarMarca(marca)}
                                        className="accent-primary"
                                    />

                                    {marca}
                                </label>
                            ))}

                        </div>

                    </div>

                    {/* DISPONIBILIDADE */}
                    <div className="mt-5 border-t border-gray-100 pt-5">

                        <h3 className="mb-4 text-sm font-semibold">
                            Disponibilidade
                        </h3>

                        <label className="flex cursor-pointer items-center gap-2 text-sm">

                            <input
                                type="checkbox"
                                checked={somenteEstoque}
                                onChange={e => setSomenteEstoque(e.target.checked)}
                                className="accent-primary"
                            />

                            Em estoque

                        </label>

                    </div>

                </aside>

                {/* GRADE DE PRODUTOS */}
                <div className="min-w-0">

                    {produtosOrdenados.length > 0 ? (

                        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">

                            {produtosOrdenados.map(produto => (
                                <ProdutoCard
                                    key={produto.id}
                                    produto={produto}
                                />
                            ))}

                        </div>

                    ) : (

                        <div className="flex flex-col items-center rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">

                            <PackageSearch
                                size={48}
                                strokeWidth={1}
                                className="text-gray-400"
                            />

                            <h2 className="mt-4 text-lg font-semibold">
                                Nenhum produto encontrado
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                Tente pesquisar novamente ou alterar os filtros.
                            </p>

                            <button
                                type="button"
                                onClick={limparFiltros}
                                className="mt-5 rounded-lg bg-primary px-5 py-3 text-sm text-white hover:bg-primary-hover"
                            >
                                Limpar filtros
                            </button>

                        </div>

                    )}

                </div>

            </div>

        </section>
    )
}

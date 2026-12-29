import { obterConfiguracaoEstoque, ordenarDisponibilidade } from "../utils/politicaEstoque";
import { useId, useMemo, useRef, useState, useTransition } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { ChevronDown, ChevronRight, PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";

import { useProdutos } from "../hooks/useProdutos";
import { useFuncionalidades } from "../hooks/useFuncionalidades";
import { useCategoriasStore } from "../stores/categoriasStore";
import { useEmpresaStore } from "../stores/empresaStore";
import { obterConfiguracaoCards } from "../utils/configuracaoCards";
import { buscarProdutos, normalizarBusca } from "../utils/buscarProdutos";
import {
  contarPor, filtrarProdutos, lerFaixa, lerFiltros, ordenarProdutos, selecionarModo,
  type ModoProdutos, type OrdenacaoProdutos,
} from "../utils/filtrosProdutos";
import ProdutoCard from "../components/catalog/ProdutoCard";
import { lerPagina, obterConsultaSemPagina, paginarProdutos, PARAM_PAGINA } from "../utils/paginacaoProdutos";

interface ProdutosProps {
  modo?: ModoProdutos;
}

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const campo = "min-w-0 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary";
const opcao = "flex min-h-8 cursor-pointer items-center gap-2.5 text-sm";
const controle = "h-4 w-4 shrink-0 accent-primary";
const secao = "border-t border-gray-100 pt-5";
const chavesFiltros = ["categoria", "marca", "min", "max", "estoque", "ofertas", "exclusivas", "ordem"];

export default function Produtos(props: ProdutosProps) {
  const location = useLocation();
  const pesquisaGlobal = typeof location.state?.pesquisaGlobal === "number" ? location.state.pesquisaGlobal : "normal";
  return <ListaProdutos key={`${location.pathname}:${pesquisaGlobal}`} {...props} />;
}

function ListaProdutos({ modo = "todos" }: ProdutosProps) {
  const location = useLocation();
  const { slug } = useParams();
  const [params, setSearchParams] = useSearchParams();
  const produtos = useProdutos();
  const funcionalidades = useFuncionalidades();
  const configuracao = useEmpresaStore((state) => state.configuracoes.cardsProduto);
  const card = obterConfiguracaoCards(configuracao);
  const estoque = useEmpresaStore((state) => state.configuracoes.estoque);
  const categoriasSalvas = useCategoriasStore((state) => state.categorias);
  const categorias = categoriasSalvas.filter((c) => c.ativo).sort((a, b) => a.ordem - b.ordem);
  const categoriaAtual = categorias.find((c) => c.slug === slug);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [buscaMarca, setBuscaMarca] = useState("");
  const [carregandoMais, iniciarCarregamento] = useTransition();
  const filtrosId = useId();
  const botaoFiltros = useRef<HTMLButtonElement>(null);
  const erroFaixaId = useId();

  const exibicao = useMemo(() => ({
    precos: funcionalidades.exibirPrecos && card.preco,
    precoAntigo: card.precoAntigo,
    promocaoSite: card.promocaoSite,
  }), [funcionalidades.exibirPrecos, card.preco, card.precoAntigo, card.promocaoSite]);
  const mostrarOfertas = exibicao.promocaoSite || (exibicao.precos && exibicao.precoAntigo);
  const busca = params.get("busca") || "";
  // Aumentar o lote não deve repetir a busca, os filtros e a ordenação.
  const chaveConsulta = obterConsultaSemPagina(params);
  const filtros = useMemo(() => lerFiltros(new URLSearchParams(chaveConsulta), slug || "", exibicao), [chaveConsulta, slug, exibicao]);
  const faixa = lerFaixa(filtros);

  // A busca mantém o ranking inteligente e o modo da rota (novidades/destaques).
  const base = useMemo(() => buscarProdutos(selecionarModo(produtos, modo), busca), [produtos, modo, busca]);
  const ordemVisivel: OrdenacaoProdutos = !funcionalidades.novidades && filtros.ordenacao === "novidades" ? "relevancia" : filtros.ordenacao;
  const resultado = useMemo(() => ordenarDisponibilidade(ordenarProdutos(filtrarProdutos(base, filtros, exibicao), ordemVisivel, busca), obterConfiguracaoEstoque(estoque)), [base, filtros, exibicao, ordemVisivel, busca, estoque]);
  const paginaSolicitada = lerPagina(params.get(PARAM_PAGINA));
  const paginacao = useMemo(() => paginarProdutos(resultado, paginaSolicitada), [resultado, paginaSolicitada]);

  // Facetas: considera os outros filtros, sem eliminar alternativas da própria faceta.
  const contagemCategorias = useMemo(() => contarPor(filtrarProdutos(base, filtros, exibicao, "categoria"), "categoria"), [base, filtros, exibicao]);
  const contagemMarcas = useMemo(() => contarPor(filtrarProdutos(base, filtros, exibicao, "marcas"), "marcas"), [base, filtros, exibicao]);
  const marcas = [...new Set([...contagemMarcas.keys(), ...filtros.marcas])]
    .sort((a, b) => a.localeCompare(b, "pt-BR"))
    .filter((marca) => normalizarBusca(marca).includes(normalizarBusca(buscaMarca)));

  function atualizar(alterar: (novos: URLSearchParams) => void, reiniciarPaginacao = true) {
    setSearchParams((anteriores) => {
      const novos = new URLSearchParams(anteriores);
      alterar(novos);
      if (reiniciarPaginacao) novos.delete(PARAM_PAGINA);
      return novos;
    }, { replace: true, state: location.state });
  }

  function carregarMais() {
    if (carregandoMais || !paginacao.temMais) return;
    // A URL conserva a quantidade ao atualizar a página ou retornar de um produto.
    // A transição mantém os cards existentes enquanto o próximo lote é renderizado.
    iniciarCarregamento(() => {
      atualizar((novos) => novos.set(PARAM_PAGINA, String(paginacao.pagina + 1)), false);
    });
  }

  function definir(chave: string, valor: string) {
    atualizar((novos) => {
      if (valor) novos.set(chave, valor);
      else novos.delete(chave);
    });
  }

  function alternarMarca(marca: string) {
    atualizar((novos) => {
      const selecionadas = novos.getAll("marca");
      novos.delete("marca");
      const proximas = selecionadas.includes(marca)
        ? selecionadas.filter((item) => item !== marca) : [...selecionadas, marca];
      for (const item of new Set(proximas)) novos.append("marca", item);
    });
  }

  function limparFaixa() {
    atualizar((novos) => { novos.delete("min"); novos.delete("max"); });
  }

  function limparFiltros() {
    atualizar((novos) => {
      for (const chave of chavesFiltros) novos.delete(chave);
      novos.delete("busca");
    });
    setBuscaMarca("");
  }

  const filtrosAtivos: { chave: string; texto: string; remover: () => void }[] = [];
  if (!slug && filtros.categoria) filtrosAtivos.push({
    chave: "categoria", texto: categorias.find((c) => c.slug === filtros.categoria)?.nome || filtros.categoria,
    remover: () => definir("categoria", ""),
  });
  filtros.marcas.forEach((marca) => filtrosAtivos.push({ chave: `marca:${marca}`, texto: marca, remover: () => alternarMarca(marca) }));
  if (filtros.minimo || filtros.maximo) filtrosAtivos.push({
    chave: "preco",
    texto: faixa.invalida ? "Faixa de preço inválida" :
      faixa.minimo !== undefined && faixa.maximo !== undefined ? `${moeda.format(faixa.minimo)} – ${moeda.format(faixa.maximo)}` :
      faixa.minimo !== undefined ? `A partir de ${moeda.format(faixa.minimo)}` :
      faixa.maximo !== undefined ? `Até ${moeda.format(faixa.maximo)}` : "Preço",
    remover: limparFaixa,
  });
  if (filtros.estoque) filtrosAtivos.push({ chave: "estoque", texto: "Em estoque", remover: () => definir("estoque", "") });
  if (filtros.ofertas) filtrosAtivos.push({ chave: "ofertas", texto: "Ofertas", remover: () => definir("ofertas", "") });
  if (filtros.exclusivas) filtrosAtivos.push({ chave: "exclusivas", texto: "Exclusivas do site", remover: () => definir("exclusivas", "") });
  if (busca) filtrosAtivos.push({ chave: "busca", texto: `Busca: ${busca}`, remover: () => definir("busca", "") });

  const quantidade = paginacao.total;
  const totalTexto = `${quantidade} ${quantidade === 1 ? "produto encontrado" : "produtos encontrados"}`;
  const titulo = modo === "novidades" ? "Novidades" : modo === "destaques" ? "Produtos em destaque" : categoriaAtual?.nome || "Todos os produtos";

  return (
    <section className="pb-8">
      <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-gray-500">
        <Link to="/" className="hover:text-primary">Início</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link to="/produtos" className="hover:text-primary">Produtos</Link>
        {(categoriaAtual || modo !== "todos") && <>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{titulo}</span>
        </>}
      </div>

      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{titulo}</h1>

      <div className="mt-5 flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 focus-within:border-primary">
        <Search size={20} strokeWidth={1.5} className="shrink-0 text-gray-400" aria-hidden="true" />
        <input
          type="search"
          aria-label="Pesquisar produtos"
          placeholder="Buscar por nome, descrição, código ou marca..."
          value={busca}
          onChange={(e) => definir("busca", e.target.value)}
          className="min-w-0 w-full bg-transparent text-sm outline-none"
        />
      </div>

      <div className="my-5 flex flex-wrap items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-sm font-medium text-gray-500">{totalTexto}</p>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button
            type="button"
            ref={botaoFiltros}
            aria-controls={filtrosId}
            aria-expanded={filtrosAbertos}
            onClick={() => setFiltrosAbertos((aberto) => !aberto)}
            className="flex min-h-11 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm lg:hidden"
          >
            <SlidersHorizontal size={17} aria-hidden="true" />
            Filtros
            {filtrosAtivos.length > 0 && <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-white">{filtrosAtivos.length}</span>}
          </button>
          <select
            value={ordemVisivel}
            onChange={(e) => definir("ordem", e.target.value === "relevancia" ? "" : e.target.value)}
            aria-label="Ordenar produtos"
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
          >
            <option value="relevancia">Relevância</option>
            {exibicao.precos && <>
              <option value="menor-preco">Menor preço</option>
              <option value="maior-preco">Maior preço</option>
            </>}
            {funcionalidades.novidades && <option value="novidades">Novidades primeiro</option>}
            <option value="nome-az">Nome: A-Z</option>
            <option value="nome-za">Nome: Z-A</option>
          </select>
        </div>
      </div>

      {filtrosAtivos.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2" aria-label="Filtros aplicados">
          {filtrosAtivos.map((filtro) => (
            <button
              key={filtro.chave}
              type="button"
              onClick={filtro.remover}
              aria-label={`Remover filtro: ${filtro.texto}`}
              className="flex max-w-full items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs text-primary hover:bg-gray-50"
            >
              <span className="truncate">{filtro.texto}</span>
              <X size={13} className="shrink-0" aria-hidden="true" />
            </button>
          ))}
          <button type="button" onClick={limparFiltros} className="px-2 py-1.5 text-xs font-medium text-primary hover:underline">
            Limpar tudo
          </button>
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside id={filtrosId} aria-label="Filtros de produtos" className={`${filtrosAbertos ? "block" : "hidden"} rounded-xl border border-gray-200 bg-white p-4 lg:block`}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-semibold"><SlidersHorizontal size={17} aria-hidden="true" /> Filtros</h2>
            <button type="button" onClick={limparFiltros} className="text-xs font-medium text-primary hover:underline">Limpar</button>
          </div>

          <div className="mt-5 space-y-5">
            <fieldset className={secao}>
              <legend className="sr-only">Categorias</legend>
              <p aria-hidden="true" className="mb-2 text-sm font-semibold">Categorias</p>
              {slug ? (
                <div className="space-y-2">
                  <p className="rounded-lg bg-primary/5 px-3 py-2 text-sm font-medium text-primary">{categoriaAtual?.nome || slug}</p>
                  <Link to="/produtos" className="block text-xs text-primary hover:underline">Ver todos os produtos</Link>
                </div>
              ) : (
                <>
                  <label className={opcao}>
                    <input type="radio" name={`${filtrosId}-categoria`} checked={!filtros.categoria} onChange={() => definir("categoria", "")} className={controle} />
                    <span className="flex-1">Todas</span>
                    <span className="text-xs tabular-nums text-gray-500">{[...contagemCategorias.values()].reduce((a, b) => a + b, 0)}</span>
                  </label>
                  {categorias.map((item) => {
                    const total = contagemCategorias.get(item.slug) || 0;
                    return (
                      <label key={item.id} className={opcao}>
                        <input type="radio" name={`${filtrosId}-categoria`} checked={filtros.categoria === item.slug} onChange={() => definir("categoria", item.slug)} className={controle} />
                        <span className="min-w-0 flex-1 break-words">{item.nome}</span>
                        <span className="text-xs tabular-nums text-gray-500">{total}</span>
                      </label>
                    );
                  })}
                </>
              )}
            </fieldset>

            <fieldset className={secao}>
              <legend className="sr-only">Marcas</legend>
              <p aria-hidden="true" className="mb-2 text-sm font-semibold">Marcas</p>
              <input type="search" aria-label="Filtrar lista de marcas" placeholder="Buscar marca..." className={campo} value={buscaMarca} onChange={(e) => setBuscaMarca(e.target.value)} />
              <div className="mt-2 max-h-56 overflow-y-auto pr-1">
                {marcas.length ? marcas.map((marca) => (
                  <label key={marca} className={opcao}>
                    <input type="checkbox" checked={filtros.marcas.includes(marca)} onChange={() => alternarMarca(marca)} className={controle} />
                    <span className="min-w-0 flex-1 break-words">{marca}</span>
                    <span className="text-xs tabular-nums text-gray-500">{contagemMarcas.get(marca) || 0}</span>
                  </label>
                )) : <p className="py-2 text-xs text-gray-500">Nenhuma marca encontrada.</p>}
              </div>
            </fieldset>

            {exibicao.precos && (
              <fieldset className={secao}>
                <legend className="sr-only">Faixa de preço</legend>
                <p aria-hidden="true" className="mb-3 text-sm font-semibold">Faixa de preço</p>
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-xs text-gray-500">
                    De (R$)
                    <input type="text" inputMode="decimal" placeholder="0,00" value={filtros.minimo} onChange={(e) => definir("min", e.target.value)} aria-invalid={faixa.invalida} aria-describedby={faixa.invalida ? erroFaixaId : undefined} className={`mt-1 ${campo}`} />
                  </label>
                  <label className="text-xs text-gray-500">
                    Até (R$)
                    <input type="text" inputMode="decimal" placeholder="Livre" value={filtros.maximo} onChange={(e) => definir("max", e.target.value)} aria-invalid={faixa.invalida} aria-describedby={faixa.invalida ? erroFaixaId : undefined} className={`mt-1 ${campo}`} />
                  </label>
                </div>
                {faixa.invalida && <p id={erroFaixaId} className="mt-2 text-xs text-red-600">Informe valores válidos, com o mínimo menor ou igual ao máximo.</p>}
              </fieldset>
            )}

            <fieldset className={secao}>
              <legend className="sr-only">Disponibilidade e ofertas</legend>
              <p aria-hidden="true" className="mb-2 text-sm font-semibold">Disponibilidade</p>
              <label className={opcao}>
                <input type="checkbox" checked={filtros.estoque} onChange={(e) => definir("estoque", e.target.checked ? "1" : "")} className={controle} />
                Apenas em estoque
              </label>
              {mostrarOfertas && <label className={opcao}>
                <input type="checkbox" checked={filtros.ofertas} onChange={(e) => definir("ofertas", e.target.checked ? "1" : "")} className={controle} />
                Apenas ofertas
              </label>}
              {exibicao.promocaoSite && <label className={opcao}>
                <input type="checkbox" checked={filtros.exclusivas} onChange={(e) => definir("exclusivas", e.target.checked ? "1" : "")} className={controle} />
                Exclusivas do site
              </label>}
            </fieldset>
          </div>

          <button type="button" onClick={() => { setFiltrosAbertos(false); botaoFiltros.current?.focus(); }} className="mt-5 w-full rounded-lg bg-primary px-4 py-3 text-sm font-medium text-white hover:bg-primary-hover lg:hidden">
            Ver {quantidade} {quantidade === 1 ? "produto" : "produtos"}
          </button>
        </aside>

        <div className="min-w-0">
          {quantidade > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4" aria-busy={carregandoMais}>
                {paginacao.itens.map((produto) => <ProdutoCard key={produto.id} produto={produto} />)}
                {carregandoMais && Array.from({ length: Math.min(4, paginacao.proximoLote) }, (_, indice) => (
                  <SkeletonProduto key={`skeleton-${indice}`} />
                ))}
              </div>

              <div className="mt-8 flex flex-col items-center gap-3 pb-2">
                <p role="status" aria-live="polite" className="text-sm text-gray-500">
                  Exibindo <span className="font-semibold text-foreground">{paginacao.visiveis}</span> de{" "}
                  <span className="font-semibold text-foreground">{paginacao.total}</span> produtos
                </p>
                <div className="h-1.5 w-full max-w-48 overflow-hidden rounded-full bg-gray-200" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
                    style={{ width: `${paginacao.percentual}%` }}
                  />
                </div>
                {paginacao.temMais && (
                  <button
                    type="button"
                    disabled={carregandoMais}
                    onClick={carregarMais}
                    className="flex w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {carregandoMais ? "Carregando..." : "Carregar mais produtos"}
                    {!carregandoMais && <ChevronDown size={17} aria-hidden="true" />}
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
              <PackageSearch size={46} strokeWidth={1.25} className="text-gray-400" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-semibold">Nenhum produto encontrado</h2>
              <p className="mt-2 text-sm text-gray-500">Altere os filtros ou tente outra pesquisa.</p>
              <button type="button" onClick={limparFiltros} className="mt-5 rounded-lg bg-primary px-5 py-3 text-sm text-white hover:bg-primary-hover">Limpar filtros</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}


// Só aparece durante a transição real de renderização, sem atraso artificial.
function SkeletonProduto() {
  return (
    <div aria-hidden="true" className="min-w-0 animate-pulse overflow-hidden rounded-xl border border-gray-200 bg-white motion-reduce:animate-none">
      <div className="aspect-square bg-gray-100" />
      <div className="space-y-2 p-3">
        <div className="h-2.5 w-1/2 rounded bg-gray-200" />
        <div className="h-3 w-full rounded bg-gray-200" />
        <div className="h-3 w-3/4 rounded bg-gray-200" />
        <div className="h-5 w-1/2 rounded bg-gray-200" />
        <div className="h-9 w-full rounded-lg bg-gray-200" />
      </div>
    </div>
  );
}

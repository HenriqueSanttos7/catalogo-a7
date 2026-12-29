import ImagemProduto from "../../components/ui/ImagemProduto";
import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { AdminLayoutContext } from "../../layouts/AdminLayout";

import {
  Plus,
  Search,
  Package,
  CheckCircle,
  Archive,
  Pencil,
  Copy,
  Trash2,
  ListChecks,
  Maximize2,
  Minimize2,
  ImageOff,
  Banknote,
  Download,
  Upload,
  Columns3,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
} from "lucide-react";

import { toast } from "sonner";

import ImportarProdutosCsv from "../../components/admin/ImportarProdutosCsv";
import FormularioProduto from "../../components/admin/FormularioProduto";
import EdicaoProdutosMassa from "../../components/admin/EdicaoProdutosMassa";
import { useProdutosStore } from "../../stores/produtosStore";
import { useCategoriasStore } from "../../stores/categoriasStore";
import type { Produto } from "../../types/Produto";
import { useAcessoAdmin } from "../../hooks/useAcessoAdmin";
import {
  COLUNAS_PRODUTOS,
  COLUNAS_PADRAO,
  TAMANHOS_PAGINA,
  PREFERENCIAS_KEY,
  pendenciasProduto,
  rotulosPendencias,
  indicadoresProdutos,
  mapaCategorias,
  filtrarProdutosAdmin,
  ordenarProdutosAdmin,
  paginarProdutosAdmin,
  selecionarPagina,
  lerPreferenciasTabela,
  gerarCsvProdutos,
  type ColunaProduto,
  type CampoOrdenacao,
  type OrdenacaoAdmin,
} from "../../utils/tabelaProdutosAdmin";

const classeInput =
  "rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary";

export default function ProdutosAdmin() {
  const { pode } = useAcessoAdmin();
  const { larguraTotalProdutos, alternarLarguraProdutos } =
    useOutletContext<AdminLayoutContext>();
  const podeVisualizar = pode("produtos_visualizar");
  const podeEditar = pode("produtos_editar");
  const podePrecos = pode("produtos_precos");
  const podeCadastrar = podeEditar && podePrecos;
  const podeEdicaoMassa = podeEditar || podePrecos;
  const produtos = useProdutosStore((state) => state.produtos);
  const salvarProduto = useProdutosStore((state) => state.salvarProduto);
  const removerProduto = useProdutosStore((state) => state.removerProduto);

  const alternarStatus = useProdutosStore((state) => state.alternarStatus);

  const categorias = useCategoriasStore((state) => state.categorias);

  const [fabricante, setFabricante] = useState("");
  const [ecommerce, setEcommerce] = useState("");

  const fabricantes = [
    ...new Set(produtos.map((produto) => produto.fabricante).filter(Boolean)),
  ].sort();

  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [status, setStatus] = useState("");
  const [pendencia, setPendencia] = useState("");
  const [preferencias, setPreferencias] = useState(() => {
    try {
      return lerPreferenciasTabela(window.localStorage);
    } catch {
      return lerPreferenciasTabela();
    }
  });
  const [pagina, setPagina] = useState(1);
  const [ordem, setOrdem] = useState<OrdenacaoAdmin>({
    campo: "codigo",
    direcao: "asc",
  });
  const [editando, setEditando] = useState<Produto | null>(null);
  const [selecionados, setSelecionados] = useState<Set<number>>(
    () => new Set()
  );
  const [edicaoMassaAberta, setEdicaoMassaAberta] = useState(false);
  const [importacaoAberta, setImportacaoAberta] = useState(false);

  const indicadores = useMemo(() => indicadoresProdutos(produtos), [produtos]);
  const nomesCategorias = useMemo(
    () => mapaCategorias(categorias),
    [categorias]
  );
  const colunas = COLUNAS_PRODUTOS.filter((c) =>
    preferencias.colunas.includes(c.id)
  );
  const ordemAtiva: OrdenacaoAdmin =
    ordem.campo === "nome" || preferencias.colunas.includes(ordem.campo)
      ? ordem
      : { campo: "nome", direcao: "asc" };

  const { campo: campoOrdem, direcao: direcaoOrdem } = ordemAtiva;
  const lista = useMemo(
    () =>
      ordenarProdutosAdmin(
        filtrarProdutosAdmin(produtos, {
          busca,
          categoria,
          status,
          fabricante,
          ecommerce,
          pendencia,
        }),
        { campo: campoOrdem, direcao: direcaoOrdem },
        nomesCategorias
      ),
    [
      produtos,
      busca,
      categoria,
      status,
      fabricante,
      ecommerce,
      pendencia,
      campoOrdem,
      direcaoOrdem,
      nomesCategorias,
    ]
  );

  const paginacao = paginarProdutosAdmin(lista, pagina, preferencias.tamanho);
  const listaSelecionada = lista.filter((produto) =>
    selecionados.has(produto.id)
  );
  const selecionadosPagina = paginacao.itens.filter((produto) =>
    selecionados.has(produto.id)
  ).length;
  const todosPagina =
    paginacao.itens.length > 0 && selecionadosPagina === paginacao.itens.length;
  const temFiltros = Boolean(
    busca || categoria || status || fabricante || ecommerce || pendencia
  );

  function alterarFiltro() {
    setPagina(1);
    limparSelecao();
  }

  function limparFiltros() {
    setBusca("");
    setCategoria("");
    setStatus("");
    setFabricante("");
    setEcommerce("");
    setPendencia("");
    alterarFiltro();
  }

  function salvarPreferencias(novas: typeof preferencias) {
    setPreferencias(novas);
    try {
      window.localStorage.setItem(PREFERENCIAS_KEY, JSON.stringify(novas));
    } catch {
      /* preferência ainda funciona nesta sessão */
    }
  }

  function alternarColuna(id: ColunaProduto) {
    const novas = preferencias.colunas.includes(id)
      ? preferencias.colunas.filter((c) => c !== id)
      : [...preferencias.colunas, id];
    salvarPreferencias({ ...preferencias, colunas: novas });
    if (ordem.campo === id && !novas.includes(id)) {
      setOrdem({ campo: "nome", direcao: "asc" });
      setPagina(1);
    }
  }

  function ordenar(campo: CampoOrdenacao) {
    setOrdem({
      campo,
      direcao:
        ordemAtiva.campo === campo && ordemAtiva.direcao === "asc"
          ? "desc"
          : "asc",
    });
    setPagina(1);
  }

  function exportar() {
    if (!podeVisualizar || !lista.length) return;
    try {
      const url = URL.createObjectURL(
        new Blob([gerarCsvProdutos(lista, nomesCategorias)], {
          type: "text/csv;charset=utf-8",
        })
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "produtos-catalogo-a7.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(`${lista.length} produtos incluídos no CSV.`);
    } catch {
      toast.error("Não foi possível exportar os produtos.");
    }
  }

  function limparSelecao() {
    setEdicaoMassaAberta(false);
    setSelecionados(new Set());
  }

  function alternarSelecao(id: number) {
    if (!podeEdicaoMassa || editando) return;
    setEdicaoMassaAberta(false);
    setSelecionados((anteriores) => {
      const proximos = new Set(anteriores);
      if (proximos.has(id)) proximos.delete(id);
      else proximos.add(id);
      return proximos;
    });
  }

  function selecionarTodos() {
    if (!podeEdicaoMassa || editando) return;
    setEdicaoMassaAberta(false);
    setSelecionados((anteriores) =>
      selecionarPagina(anteriores, paginacao.itens)
    );
  }

  function gerarId() {
    return produtos.reduce((maior, p) => Math.max(maior, p.id + 1), Date.now());
  }

  function abrirFormulario(produto: Produto) {
    if (!podeEditar && !podePrecos) return;
    limparSelecao();
    setEditando(produto);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function novoProduto() {
    if (!podeCadastrar) return;
    abrirFormulario({
      id: gerarId(),
      codigo: "",
      nome: "",
      marca: "",
      descricao: "",
      categoria: "",
      preco: 0,
      estoque: 0,
      imagem: "",
      imagens: [],
      especificacoes: {},
      destaque: false,
      novidade: false,
      ativo: true,
      codigoBarras: "",
      referencia: "",
      unidade: "UN",
      fabricante: "",
      disponivelEcommerce: true,
      disponivelVenda: true,
      permiteEntrega: true,
      promocaoSite: false,
    });
  }

  function duplicar(produto: Produto) {
    if (!podeCadastrar) return;
    abrirFormulario({
      ...produto,
      id: gerarId(),
      codigo: "",
      nome: `${produto.nome} - Cópia`,
      estoque: 0,
      ativo: false,
      codigoBarras: "",
      disponivelEcommerce: false,
      promocaoSite: false,
    });
  }

  function salvar(produto: Produto) {
    const original = useProdutosStore
      .getState()
      .produtos.find((p) => p.id === produto.id);
    if ((!podeEditar && !podePrecos) || (!original && !podeCadastrar)) {
      toast.error("Seu perfil não permite esta operação.");
      return;
    }

    // Preservar todos os campos fora das permissões concedidas.
    let dados = produto;
    if (original && !podeEditar) {
      dados = {
        ...original,
        preco: produto.preco,
        precoAntigo: produto.precoAntigo,
        precoCrediario: produto.precoCrediario,
        formaPagamento: produto.formaPagamento,
        promocaoSite: produto.promocaoSite,
      };
    } else if (original && !podePrecos) {
      dados = {
        ...produto,
        preco: original.preco,
        precoAntigo: original.precoAntigo,
        precoCrediario: original.precoCrediario,
        formaPagamento: original.formaPagamento,
        promocaoSite: original.promocaoSite,
      };
    }

    try {
      salvarProduto(dados);
      setEditando(null);
      toast.success("Produto salvo com sucesso!");
    } catch (erro) {
      toast.error(
        erro instanceof Error ? erro.message : "Não foi possível salvar."
      );
    }
  }

  function excluir(produto: Produto) {
    if (!podeEditar) return;
    if (window.confirm(`Excluir o produto "${produto.nome}"?`)) {
      try {
        removerProduto(produto.id);
        toast.success("Produto removido!");
      } catch (erro) {
        toast.error(
          erro instanceof Error ? erro.message : "Não foi possível remover."
        );
      }
    }
  }

  function formatarPreco(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function cabecalho(campo: CampoOrdenacao, titulo: string) {
    const ativo = ordemAtiva.campo === campo;
    const Icone = !ativo
      ? ArrowUpDown
      : ordemAtiva.direcao === "asc"
        ? ArrowUp
        : ArrowDown;
    return (
      <th
        key={campo}
        scope="col"
        aria-sort={
          ativo
            ? ordemAtiva.direcao === "asc"
              ? "ascending"
              : "descending"
            : "none"
        }
        className="whitespace-nowrap px-3 py-3 font-medium"
      >
        <button
          type="button"
          onClick={() => ordenar(campo)}
          className="flex items-center gap-1.5 text-left hover:text-primary"
          title={`Ordenar por ${titulo}`}
        >
          {titulo}
          <Icone
            size={13}
            aria-hidden="true"
            className={ativo ? "text-primary" : "text-gray-400"}
          />
        </button>
      </th>
    );
  }

  function celula(produto: Produto, coluna: ColunaProduto) {
    const texto = (valor?: string) => valor?.trim() || "—";
    switch (coluna) {
      case "codigo":
        return <span className="tabular-nums">{texto(produto.codigo)}</span>;
      case "categoria":
        return (
          nomesCategorias.get(produto.categoria) ??
          (produto.categoria || "Sem categoria")
        );
      case "preco":
      case "precoAntigo":
      case "precoCrediario": {
        const valor = produto[coluna];
        return typeof valor === "number" && Number.isFinite(valor) ? (
          <span className="whitespace-nowrap font-medium text-primary">
            {formatarPreco(valor)}
          </span>
        ) : (
          "—"
        );
      }
      case "estoque":
        return (
          <span
            className={produto.estoque > 0 ? "text-green-600" : "text-red-500"}
          >
            {Number.isFinite(produto.estoque) ? produto.estoque : "—"} un.
          </span>
        );
      case "ativo":
        return (
          <button
            type="button"
            role="switch"
            aria-label={`Ativar ${produto.nome}`}
            aria-checked={produto.ativo !== false}
            disabled={!!editando || !podeEditar}
            onClick={() => {
              if (!podeEditar) return;
              try {
                alternarStatus(produto.id);
              } catch (erro) {
                toast.error(
                  erro instanceof Error
                    ? erro.message
                    : "Não foi possível alterar a situação."
                );
              }
            }}
            className={`rounded-full px-3 py-1 text-xs font-medium disabled:cursor-default ${produto.ativo !== false ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}
          >
            {produto.ativo !== false ? "Ativo" : "Inativo"}
          </button>
        );
      case "disponivelEcommerce":
        return produto.disponivelEcommerce !== false ? "Visível" : "Oculto";
      case "promocaoSite":
        return produto.promocaoSite === true ? "Sim" : "Não";
      case "pendencias": {
        const pendencias = pendenciasProduto(produto);
        return pendencias.length ? (
          <div className="flex flex-wrap gap-1">
            {pendencias.map((item) => (
              <span
                key={item}
                className="whitespace-nowrap rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-700"
              >
                {rotulosPendencias[item]}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-green-600">Sem pendências</span>
        );
      }
      default:
        return texto(produto[coluna]);
    }
  }

  return (
    <section className="min-w-0 space-y-6">
      {/* CABEÇALHO */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Produtos</h1>

          <p className="mt-2 text-sm text-gray-500">
            Gerencie os produtos do catálogo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {podeVisualizar && podeCadastrar && (
            <button
              type="button"
              disabled={!!editando || edicaoMassaAberta}
              onClick={() => setImportacaoAberta(true)}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium hover:border-primary disabled:opacity-50"
            >
              <Upload size={18} /> Importar CSV
            </button>
          )}
          <button
            type="button"
            disabled={
              (!!editando && (podeEditar || podePrecos)) || !podeCadastrar
            }
            title={
              podeCadastrar
                ? "Novo produto"
                : "Cadastro exige permissão de edição e preços"
            }
            onClick={novoProduto}
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
          >
            <Plus size={20} />
            Novo produto
          </button>
        </div>
      </div>

      {podeVisualizar &&
        podeCadastrar &&
        importacaoAberta &&
        !editando &&
        !edicaoMassaAberta && (
          <ImportarProdutosCsv
            onCancelar={() => setImportacaoAberta(false)}
            onAplicado={(novos, atualizados) => {
              setImportacaoAberta(false);
              limparSelecao();
              setPagina(1);
              toast.success(
                `Importação concluída: ${novos} novos e ${atualizados} atualizados.`
              );
            }}
          />
        )}

      {!podeEditar && !podePrecos && (
        <p className="rounded-xl bg-gray-100 p-3 text-sm text-gray-600">
          Seu perfil possui acesso somente para consulta.
        </p>
      )}

      {/* FORMULÁRIO */}
      {editando && (podeEditar || podePrecos) && (
        <FormularioProduto
          key={`${editando.id}-${podeEditar}-${podePrecos}`}
          podeEditar={podeEditar}
          podePrecos={podePrecos}
          produto={editando}
          onSalvar={salvar}
          onCancelar={() => setEditando(null)}
        />
      )}

      {/* INDICADORES */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {[
          {
            titulo: "Total de produtos",
            valor: produtos.length,
            icone: Package,
          },
          {
            titulo: "Produtos ativos",
            valor: indicadores.ativos,
            icone: CheckCircle,
          },
          {
            titulo: "Sem estoque",
            valor: indicadores["sem-estoque"],
            icone: Archive,
          },
          {
            titulo: "Sem foto principal",
            valor: indicadores["sem-foto"],
            icone: ImageOff,
          },
          {
            titulo: "Sem preço",
            valor: indicadores["sem-preco"],
            icone: Banknote,
          },
        ].map((item) => {
          const Icone = item.icone;

          return (
            <div
              key={item.titulo}
              className="rounded-2xl border border-gray-200 bg-white p-4"
            >
              <div className="mb-4 w-fit rounded-xl bg-primary/10 p-3 text-primary">
                <Icone
                  size={23}
                  strokeWidth={1.7}
                />
              </div>

              <p className="text-sm text-gray-500">{item.titulo}</p>

              <p className="mt-2 text-3xl font-semibold">{item.valor}</p>
            </div>
          );
        })}
      </div>

      {/* FILTROS */}
      <div className="min-w-0 space-y-4 rounded-2xl border border-gray-200 bg-white p-4">
        <div className="grid gap-3 lg:grid-cols-[2fr_1fr_1fr]">
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4">
            <Search
              size={18}
              className="text-gray-400"
            />

            <input
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                alterarFiltro();
              }}
              placeholder="Buscar nome, código ou referência..."
              aria-label="Buscar produtos"
              className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none"
            />
          </div>

          <select
            value={categoria}
            aria-label="Filtrar categoria"
            onChange={(e) => {
              setCategoria(e.target.value);
              alterarFiltro();
            }}
            className={classeInput}
          >
            <option value="">Todas as categorias</option>

            {categorias.map((item) => (
              <option
                key={item.id}
                value={item.slug}
              >
                {item.nome}
              </option>
            ))}
          </select>

          <select
            value={status}
            aria-label="Filtrar status"
            onChange={(e) => {
              setStatus(e.target.value);
              alterarFiltro();
            }}
            className={classeInput}
          >
            <option value="">Todos os status</option>
            <option value="ativo">Ativos</option>
            <option value="inativo">Inativos</option>
            <option value="sem-estoque">Sem estoque</option>
          </select>

          <select
            value={fabricante}
            aria-label="Filtrar fabricante"
            onChange={(e) => {
              setFabricante(e.target.value);
              alterarFiltro();
            }}
            className={classeInput}
          >
            <option value="">Todos os fabricantes</option>

            {fabricantes.map((item) => (
              <option
                key={item}
                value={item}
              >
                {item}
              </option>
            ))}
          </select>

          <select
            value={ecommerce}
            aria-label="Filtrar disponibilidade no catálogo"
            onChange={(e) => {
              setEcommerce(e.target.value);
              alterarFiltro();
            }}
            className={classeInput}
          >
            <option value="">Disponibilidade e-commerce</option>
            <option value="sim">Disponível</option>
            <option value="nao">Indisponível</option>
          </select>
          <select
            value={pendencia}
            onChange={(e) => {
              setPendencia(e.target.value);
              alterarFiltro();
            }}
            className={classeInput}
            aria-label="Filtrar pendências"
          >
            <option value="">Todas as pendências</option>
            <option value="qualquer">Com pendências</option>
            <option value="nenhuma">Sem pendências</option>
            <option value="sem-foto">Sem foto principal</option>
            <option value="sem-preco">Sem preço</option>
            <option value="sem-estoque">Sem estoque</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <p
              role="status"
              className="text-sm text-gray-500"
            >
              {lista.length}{" "}
              {lista.length === 1
                ? "produto encontrado"
                : "produtos encontrados"}
            </p>
            {temFiltros && (
              <button
                type="button"
                onClick={limparFiltros}
                className="text-xs font-medium text-primary hover:underline"
              >
                Limpar filtros
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={larguraTotalProdutos}
              title={
                larguraTotalProdutos
                  ? "Voltar à largura padrão"
                  : "Usar toda a largura disponível"
              }
              onClick={alternarLarguraProdutos}
              className={`hidden items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors lg:flex ${larguraTotalProdutos ? "border-primary bg-primary/10 text-primary" : "border-gray-200 bg-white hover:border-primary"}`}
            >
              {larguraTotalProdutos ? (
                <Minimize2
                  size={17}
                  aria-hidden="true"
                />
              ) : (
                <Maximize2
                  size={17}
                  aria-hidden="true"
                />
              )}
              {larguraTotalProdutos ? "Restaurar largura" : "Expandir tabela"}
            </button>
            <details className="relative">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm [&::-webkit-details-marker]:hidden">
                <Columns3
                  size={17}
                  aria-hidden="true"
                />{" "}
                Colunas
              </summary>
              <div className="absolute left-0 z-30 mt-2 w-64 sm:left-auto sm:right-0 max-w-[calc(100vw-2rem)] rounded-xl border border-gray-200 bg-white p-3 shadow-lg">
                <div className="flex items-center justify-between gap-2 pb-2">
                  <span className="text-sm font-semibold">Exibir colunas</span>
                  <button
                    type="button"
                    className="text-xs text-primary hover:underline"
                    onClick={() => {
                      salvarPreferencias({
                        ...preferencias,
                        colunas: [...COLUNAS_PADRAO],
                      });
                      if (
                        ordem.campo !== "nome" &&
                        !COLUNAS_PADRAO.includes(ordem.campo)
                      ) {
                        setOrdem({ campo: "nome", direcao: "asc" });
                        setPagina(1);
                      }
                    }}
                  >
                    Restaurar
                  </button>
                </div>
                <div className="max-h-72 space-y-2 overflow-y-auto">
                  {COLUNAS_PRODUTOS.map((coluna) => (
                    <label
                      key={coluna.id}
                      className="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={preferencias.colunas.includes(coluna.id)}
                        onChange={() => alternarColuna(coluna.id)}
                        className="h-4 w-4 accent-primary"
                      />
                      {coluna.titulo}
                    </label>
                  ))}
                </div>
              </div>
            </details>
            {podeVisualizar && (
              <button
                type="button"
                disabled={!lista.length}
                onClick={exportar}
                title="Exportar todos os resultados filtrados"
                className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm hover:border-primary disabled:opacity-50"
              >
                <Download
                  size={17}
                  aria-hidden="true"
                />{" "}
                Exportar CSV
              </button>
            )}
          </div>
        </div>

        {podeEdicaoMassa && listaSelecionada.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-primary/5 p-3">
            <p
              role="status"
              aria-live="polite"
              className="text-sm font-medium text-primary"
            >
              {listaSelecionada.length} de {lista.length} produtos selecionados
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {listaSelecionada.length < lista.length && (
                <button
                  type="button"
                  disabled={!!editando}
                  onClick={() =>
                    setSelecionados(new Set(lista.map((p) => p.id)))
                  }
                  className="rounded-lg px-3 py-2 text-xs font-medium text-primary hover:underline disabled:opacity-50"
                >
                  Selecionar todos os {lista.length} resultados
                </button>
              )}
              <button
                type="button"
                disabled={!!editando}
                onClick={limparSelecao}
                className="rounded-lg px-3 py-2 text-xs font-medium text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              >
                Limpar seleção
              </button>
              <button
                type="button"
                disabled={!!editando}
                onClick={() => setEdicaoMassaAberta(true)}
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
              >
                <ListChecks
                  size={18}
                  aria-hidden="true"
                />{" "}
                Editar selecionados
              </button>
            </div>
          </div>
        )}

        {podeEdicaoMassa &&
          edicaoMassaAberta &&
          listaSelecionada.length > 0 &&
          !editando && (
            <EdicaoProdutosMassa
              key={`${podeEditar}-${podePrecos}`}
              produtos={listaSelecionada}
              categorias={categorias}
              podeEditar={podeEditar}
              podePrecos={podePrecos}
              onCancelar={() => setEdicaoMassaAberta(false)}
              onAplicado={(quantidade) => {
                setEdicaoMassaAberta(false);
                limparSelecao();
                toast.success(
                  `${quantidade} ${quantidade === 1 ? "produto atualizado" : "produtos atualizados"} com sucesso!`
                );
              }}
            />
          )}

        {/* TABELA */}
        <div className="w-full min-w-0 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="border-y border-gray-100 bg-gray-50 text-xs text-gray-500">
              <tr>
                {podeEdicaoMassa && (
                  <th className="w-12 py-4 pl-4 pr-1">
                    <input
                      type="checkbox"
                      ref={(elemento) => {
                        if (elemento)
                          elemento.indeterminate =
                            selecionadosPagina > 0 && !todosPagina;
                      }}
                      checked={todosPagina}
                      disabled={!paginacao.itens.length || !!editando}
                      onChange={selecionarTodos}
                      aria-label="Selecionar produtos desta página"
                      title="Selecionar produtos desta página"
                      className="h-4 w-4 cursor-pointer accent-primary disabled:opacity-40"
                    />
                  </th>
                )}
                {cabecalho("nome", "Produto")}
                {colunas.map((coluna) => cabecalho(coluna.id, coluna.titulo))}
                <th className="p-4 font-medium">Ações</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {paginacao.itens.map((produto) => (
                <tr
                  key={produto.id}
                  className={`transition-colors hover:bg-gray-50 ${podeEdicaoMassa && selecionados.has(produto.id) ? "bg-primary/5" : ""}`}
                >
                  {podeEdicaoMassa && (
                    <td className="w-12 py-4 pl-4 pr-1">
                      <input
                        type="checkbox"
                        checked={selecionados.has(produto.id)}
                        disabled={!!editando}
                        onChange={() => alternarSelecao(produto.id)}
                        aria-label={`Selecionar ${produto.nome}`}
                        className="h-4 w-4 cursor-pointer accent-primary disabled:opacity-40"
                      />
                    </td>
                  )}
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <ImagemProduto
                        src={produto.imagem}
                        alt={produto.nome}
                        loading="lazy"
                        className="h-14 w-14 shrink-0 rounded-lg border border-gray-100 bg-white object-contain p-1"
                      />

                      <div className="min-w-32">
                        <p className="font-medium">{produto.nome}</p>
                      </div>
                    </div>
                  </td>

                  {colunas.map((coluna) => (
                    <td
                      key={coluna.id}
                      className="px-3 py-3 text-gray-600"
                    >
                      {celula(produto, coluna.id)}
                    </td>
                  ))}

                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Editar"
                        aria-label="Editar produto"
                        disabled={
                          (!!editando && (podeEditar || podePrecos)) ||
                          (!podeEditar && !podePrecos)
                        }
                        onClick={() => abrirFormulario(produto)}
                        className="rounded-lg p-2 text-primary hover:bg-primary/10 disabled:opacity-30"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        type="button"
                        title="Duplicar"
                        aria-label="Duplicar produto"
                        disabled={
                          (!!editando && (podeEditar || podePrecos)) ||
                          !podeCadastrar
                        }
                        onClick={() => duplicar(produto)}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                      >
                        <Copy size={18} />
                      </button>

                      <button
                        type="button"
                        title="Excluir"
                        aria-label="Excluir produto"
                        disabled={
                          (!!editando && (podeEditar || podePrecos)) ||
                          !podeEditar
                        }
                        onClick={() => excluir(produto)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-30"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-3">
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
            <label className="flex items-center gap-2">
              Por página
              <select
                value={preferencias.tamanho}
                onChange={(e) => {
                  salvarPreferencias({
                    ...preferencias,
                    tamanho: Number(e.target.value),
                  });
                  setPagina(1);
                }}
                className="rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm text-foreground"
              >
                {TAMANHOS_PAGINA.map((t) => (
                  <option
                    key={t}
                    value={t}
                  >
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <span aria-live="polite">
              {paginacao.inicio}–{paginacao.fim} de {paginacao.total}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Página anterior"
              disabled={paginacao.atual <= 1}
              onClick={() => setPagina(paginacao.atual - 1)}
              className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50 disabled:opacity-30"
            >
              <ChevronLeft size={19} />
            </button>
            <span className="whitespace-nowrap text-sm tabular-nums">
              Página {paginacao.atual} de {paginacao.paginas}
            </span>
            <button
              type="button"
              aria-label="Próxima página"
              disabled={paginacao.atual >= paginacao.paginas}
              onClick={() => setPagina(paginacao.atual + 1)}
              className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50 disabled:opacity-30"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>

        {lista.length === 0 && (
          <div className="flex flex-col items-center py-16 text-center">
            <Package
              size={48}
              strokeWidth={1}
              className="text-gray-300"
            />

            <h2 className="mt-4 font-semibold">Nenhum produto encontrado</h2>

            <p className="mt-2 text-sm text-gray-500">
              Cadastre um produto ou altere os filtros.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

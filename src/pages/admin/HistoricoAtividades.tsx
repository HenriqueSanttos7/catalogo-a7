import { Fragment, useMemo, useState } from "react";
import {
  History,
  Search,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Package,
  FileSpreadsheet,
  SlidersHorizontal,
  UsersRound,
  ListFilter,
  X,
} from "lucide-react";
import { useProdutosStore } from "../../stores/produtosStore";
import { useAcessoAdmin } from "../../hooks/useAcessoAdmin";
import { perfisUsuario } from "../../types/Usuario";
import {
  rotulosAtividade,
  type Atividade,
  type TipoAtividade,
} from "../../types/Atividade";
import {
  filtrarHistorico,
  LIMITE_ATIVIDADES,
  type FiltrosHistorico,
  type FiltroTipo,
} from "../../utils/historicoProdutos";

const filtrosPadrao: FiltrosHistorico = {
  busca: "",
  usuario: "",
  tipo: "",
  inicio: "",
  fim: "",
};
const classes: Record<TipoAtividade, string> = {
  inclusao: "bg-green-50 text-green-700",
  edicao: "bg-primary/10 text-primary",
  exclusao: "bg-red-50 text-red-700",
  status: "bg-gray-100 text-gray-600",
  massa: "bg-primary/10 text-primary",
  csv: "bg-primary/10 text-primary",
};
const classeInput =
  "w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary";
const formatoData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "medium",
});

function resumo(a: Atividade) {
  if (a.produtos.length === 1) return a.produtos[0].nome || "Produto sem nome";
  const novos = a.produtos.filter((p) => p.operacao === "inclusao").length;
  const excluidos = a.produtos.filter((p) => p.operacao === "exclusao").length;
  const editados = a.produtos.length - novos - excluidos;
  return [
    novos ? `${novos} novo(s)` : "",
    editados ? `${editados} atualizado(s)` : "",
    excluidos ? `${excluidos} excluído(s)` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

function Paginacao({
  pagina,
  total,
  tamanho,
  aoMudar,
}: {
  pagina: number;
  total: number;
  tamanho: number;
  aoMudar: (p: number) => void;
}) {
  const paginas = Math.max(1, Math.ceil(total / tamanho));
  if (total <= tamanho) return null;
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 text-xs text-gray-500">
      <span className="mr-1">
        Página {pagina} de {paginas}
      </span>
      <button
        type="button"
        disabled={pagina <= 1}
        aria-label="Página anterior"
        onClick={() => aoMudar(pagina - 1)}
        className="rounded-lg border border-gray-200 bg-white p-2 hover:border-primary disabled:opacity-40"
      >
        <ChevronLeft size={16} />
      </button>
      <button
        type="button"
        disabled={pagina >= paginas}
        aria-label="Próxima página"
        onClick={() => aoMudar(pagina + 1)}
        className="rounded-lg border border-gray-200 bg-white p-2 hover:border-primary disabled:opacity-40"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

function DetalhesAtividade({ atividade }: { atividade: Atividade }) {
  const [pagina, setPagina] = useState(1);
  const tamanho = 10;
  const produtos = atividade.produtos.slice(
    (pagina - 1) * tamanho,
    pagina * tamanho
  );
  return (
    <div className="space-y-3 p-4 md:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold">Alterações registradas</h3>
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
          {atividade.produtos.length} produto(s)
        </span>
      </div>
      {produtos.map((p) => (
        <div
          key={p.id}
          className="overflow-hidden rounded-xl border border-gray-200 bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-4 py-3">
            <div className="min-w-0">
              <p className="break-words text-sm font-semibold">
                {p.nome || "Produto sem nome"}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                Código: {p.codigo || "—"}
              </p>
            </div>
            <span
              className={`rounded-md px-2 py-1 text-xs font-medium ${classes[p.operacao]}`}
            >
              {rotulosAtividade[p.operacao]}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] table-fixed text-left text-xs">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th
                    scope="col"
                    className="w-[28%] p-3 font-medium"
                  >
                    Campo
                  </th>
                  <th
                    scope="col"
                    className="w-[36%] p-3 font-medium"
                  >
                    Antes
                  </th>
                  <th
                    scope="col"
                    className="w-[36%] p-3 font-medium"
                  >
                    Depois
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {p.campos.map((campo) => (
                  <tr key={campo.campo}>
                    <th
                      scope="row"
                      className="break-words p-3 text-left font-medium"
                    >
                      {campo.rotulo}
                    </th>
                    <td className="whitespace-pre-wrap break-words p-3 align-top text-gray-500">
                      {campo.anterior ?? "—"}
                    </td>
                    <td className="whitespace-pre-wrap break-words p-3 align-top font-medium">
                      {campo.novo ?? "—"}
                    </td>
                  </tr>
                ))}
                {!p.campos.length && (
                  <tr>
                    <td
                      colSpan={3}
                      className="p-3 text-gray-500"
                    >
                      Cadastro sem outros campos registrados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      <Paginacao
        pagina={pagina}
        total={atividade.produtos.length}
        tamanho={tamanho}
        aoMudar={setPagina}
      />
    </div>
  );
}

export default function HistoricoAtividades() {
  const { pode } = useAcessoAdmin();
  const historico = useProdutosStore((s) => s.historico);
  const [filtros, setFiltros] = useState<FiltrosHistorico>(filtrosPadrao);
  const [pagina, setPagina] = useState(1);
  const [aberto, setAberto] = useState<string | null>(null);
  const lista = useMemo(
    () => filtrarHistorico(historico, filtros),
    [historico, filtros]
  );
  const autores = useMemo(() => {
    const unicos = new Map<string, Atividade["autor"]>();
    for (const atividade of historico) {
      if (!unicos.has(atividade.autor.id))
        unicos.set(atividade.autor.id, atividade.autor);
    }
    return [...unicos.values()].sort((a, b) =>
      a.nome.localeCompare(b.nome, "pt-BR")
    );
  }, [historico]);
  const totalProdutos = useMemo(
    () => historico.reduce((total, a) => total + a.produtos.length, 0),
    [historico]
  );
  const importacoes = useMemo(
    () => historico.filter((a) => a.tipo === "csv").length,
    [historico]
  );
  const tamanho = 15;
  const paginaAtual = Math.min(
    pagina,
    Math.max(1, Math.ceil(lista.length / tamanho))
  );
  const itens = lista.slice((paginaAtual - 1) * tamanho, paginaAtual * tamanho);
  const periodoInvalido =
    !!filtros.inicio && !!filtros.fim && filtros.inicio > filtros.fim;

  function alterar<K extends keyof FiltrosHistorico>(
    campo: K,
    valor: FiltrosHistorico[K]
  ) {
    setFiltros((atual) => ({ ...atual, [campo]: valor }));
    setPagina(1);
    setAberto(null);
  }

  if (!pode("historico_visualizar"))
    return <p className="text-sm text-gray-500">Acesso restrito.</p>;

  return (
    <section className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-primary/10 p-3 text-primary">
            <History
              size={24}
              aria-hidden="true"
            />
          </span>
          <div>
            <h1 className="text-2xl font-semibold md:text-3xl">
              Histórico de atividades
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Acompanhe as alterações realizadas no cadastro de produtos.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            titulo: "Operações registradas",
            valor: historico.length,
            icone: History,
          },
          {
            titulo: "Produtos envolvidos",
            valor: totalProdutos,
            icone: Package,
          },
          {
            titulo: "Usuários registrados",
            valor: autores.length,
            icone: UsersRound,
          },
          {
            titulo: "Importações CSV",
            valor: importacoes,
            icone: FileSpreadsheet,
          },
        ].map(({ titulo, valor, icone: Icone }) => (
          <div
            key={titulo}
            className="rounded-2xl border border-gray-200 bg-white p-4"
          >
            <Icone
              size={19}
              className="mb-3 text-primary"
              aria-hidden="true"
            />
            <div className="text-2xl font-semibold tabular-nums">
              {valor.toLocaleString("pt-BR")}
            </div>
            <p className="mt-1 text-xs text-gray-500">{titulo}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4 md:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <SlidersHorizontal
              size={18}
              className="text-primary"
            />{" "}
            Filtros
          </h2>
          <button
            type="button"
            onClick={() => {
              setFiltros(filtrosPadrao);
              setPagina(1);
              setAberto(null);
            }}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-100"
          >
            <X size={15} /> Limpar filtros
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1.5 text-xs font-medium">
            <span>Buscar</span>
            <span className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5 focus-within:border-primary">
              <Search
                size={17}
                className="shrink-0 text-gray-400"
              />
              <input
                type="search"
                value={filtros.busca}
                onChange={(e) => alterar("busca", e.target.value)}
                placeholder="Código, produto ou usuário"
                className="w-full min-w-0 bg-transparent text-sm outline-none"
              />
            </span>
          </label>
          <label className="space-y-1.5 text-xs font-medium">
            <span>Usuário</span>
            <select
              value={filtros.usuario}
              onChange={(e) => alterar("usuario", e.target.value)}
              className={classeInput}
            >
              <option value="">Todos os usuários</option>
              {autores.map((autor) => (
                <option
                  key={autor.id}
                  value={autor.id}
                >
                  {autor.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 text-xs font-medium">
            <span>Tipo de operação</span>
            <select
              value={filtros.tipo}
              onChange={(e) => alterar("tipo", e.target.value as FiltroTipo)}
              className={classeInput}
            >
              <option value="">Todas as operações</option>
              {Object.entries(rotulosAtividade).map(([id, nome]) => (
                <option
                  key={id}
                  value={id}
                >
                  {nome}
                </option>
              ))}
              <option value="precos">Alteração de preços</option>
              <option value="estoque">Alteração de estoque</option>
            </select>
          </label>
          <label className="space-y-1.5 text-xs font-medium">
            <span>Data inicial</span>
            <input
              type="date"
              value={filtros.inicio}
              max={filtros.fim || undefined}
              onChange={(e) => alterar("inicio", e.target.value)}
              className={classeInput}
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium">
            <span>Data final</span>
            <input
              type="date"
              value={filtros.fim}
              min={filtros.inicio || undefined}
              onChange={(e) => alterar("fim", e.target.value)}
              className={classeInput}
            />
          </label>
        </div>
        {periodoInvalido && (
          <p
            role="alert"
            className="mt-2 text-xs text-red-600"
          >
            A data inicial deve ser anterior ou igual à data final.
          </p>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 md:px-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <ListFilter
              size={18}
              className="text-primary"
            />{" "}
            Atividades
          </h2>
          <p className="text-xs text-gray-500">{lista.length} registro(s)</p>
        </div>
        {itens.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  {[
                    "Data e hora",
                    "Usuário",
                    "Operação",
                    "Produto / resumo",
                    "Detalhes",
                  ].map((coluna) => (
                    <th
                      scope="col"
                      key={coluna}
                      className="whitespace-nowrap px-4 py-3 font-medium"
                    >
                      {coluna}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {itens.map((a) => (
                  <Fragment key={a.id}>
                    <tr className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-4 py-4 text-xs tabular-nums">
                        {formatoData.format(new Date(a.data))}
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium">{a.autor.nome}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {perfisUsuario[a.autor.perfil]}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-block rounded-lg px-2.5 py-1.5 text-xs font-medium ${classes[a.tipo]}`}
                        >
                          {rotulosAtividade[a.tipo]}
                        </span>
                      </td>
                      <td className="max-w-60 break-words px-4 py-4">
                        <p className="font-medium">{resumo(a)}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {a.produtos.length === 1
                            ? `Cód. ${a.produtos[0].codigo || "—"}`
                            : `${a.produtos.length} produtos`}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          aria-label={
                            aberto === a.id
                              ? "Ocultar detalhes"
                              : "Ver detalhes"
                          }
                          aria-expanded={aberto === a.id}
                          onClick={() =>
                            setAberto(aberto === a.id ? null : a.id)
                          }
                          className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium hover:border-primary"
                        >
                          {aberto === a.id ? (
                            <>
                              Ocultar <ChevronUp size={15} />
                            </>
                          ) : (
                            <>
                              Ver detalhes <ChevronDown size={15} />
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                    {aberto === a.id && (
                      <tr>
                        <td
                          colSpan={5}
                          className="bg-gray-50"
                        >
                          <DetalhesAtividade
                            key={a.id}
                            atividade={a}
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
            <History
              className="mb-1 text-gray-400"
              size={34}
              aria-hidden="true"
            />
            <p className="font-medium">
              {historico.length
                ? "Nenhum resultado encontrado"
                : "Nenhuma atividade registrada"}
            </p>
            <p className="text-sm text-gray-500">
              {historico.length
                ? "Altere os filtros para consultar outros registros."
                : "As próximas alterações nos produtos aparecerão aqui."}
            </p>
          </div>
        )}
        <div className="border-t border-gray-100 px-4 py-3">
          <Paginacao
            pagina={paginaAtual}
            total={lista.length}
            tamanho={tamanho}
            aoMudar={(p) => {
              setPagina(p);
              setAberto(null);
            }}
          />
        </div>
      </div>
      <p className="text-xs leading-relaxed text-gray-500">
        Histórico local de demonstração: mantém até {LIMITE_ATIVIDADES}{" "}
        operações, sujeito ao espaço disponível. Fotos e textos longos são
        representados por resumos. Não inclui alterações anteriores à
        instalação.
      </p>
    </section>
  );
}

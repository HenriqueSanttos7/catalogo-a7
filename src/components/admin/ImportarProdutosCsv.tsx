import { useEffect, useMemo, useRef, useState } from "react";
import { Download, FileSpreadsheet, Upload, X } from "lucide-react";
import { useProdutosStore } from "../../stores/produtosStore";
import { useCategoriasStore } from "../../stores/categoriasStore";
import {
  gerarModeloCsv,
  gerarRelatorioCsv,
  lerArquivoProdutos,
  prepararImportacaoCsv,
  type DocumentoCsv,
  type ModoImportacao,
  type SituacaoCsv,
} from "../../utils/importarProdutosCsv";

interface Props {
  onCancelar: () => void;
  onAplicado: (novos: number, atualizados: number) => void;
}

const status: Record<SituacaoCsv, { texto: string; classe: string }> = {
  novo: { texto: "Novo", classe: "text-green-600" },
  atualizar: { texto: "Atualizar", classe: "text-primary" },
  ignorado: { texto: "Ignorado", classe: "text-gray-500" },
  erro: { texto: "Erro", classe: "text-red-600" },
};

function baixarCsv(nome: string, texto: string) {
  const url = URL.createObjectURL(
    new Blob([texto], { type: "text/csv;charset=utf-8" })
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ImportarProdutosCsv({ onCancelar, onAplicado }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const produtos = useProdutosStore((s) => s.produtos);
  const categorias = useCategoriasStore((s) => s.categorias);
  const aplicar = useProdutosStore((s) => s.aplicarImportacaoCsv);
  const [modo, setModo] = useState<ModoImportacao>("ambos");
  const [documento, setDocumento] = useState<DocumentoCsv | null>(null);
  const [arquivo, setArquivo] = useState("");
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState("");
  const [somenteErros, setSomenteErros] = useState(false);
  const [pagina, setPagina] = useState(1);
  const plano = useMemo(
    () =>
      documento
        ? prepararImportacaoCsv(documento, modo, produtos, categorias)
        : null,
    [documento, modo, produtos, categorias]
  );
  const lista =
    plano?.linhas.filter((l) => !somenteErros || l.situacao === "erro") ?? [];
  const paginas = Math.max(1, Math.ceil(lista.length / 50));
  const paginaAtual = Math.min(paginas, pagina);
  const quantidade = (plano?.novos ?? 0) + (plano?.atualizados ?? 0);

  useEffect(() => {
    const el = dialogo.current;
    if (!el) return;
    el.showModal();
    return () => {
      if (el.open) el.close();
    };
  }, []);

  async function carregar(file: File) {
    setLendo(true);
    setArquivo(file.name);
    setDocumento(null);
    setErro("");
    setPagina(1);
    setSomenteErros(false);
    try {
      setDocumento(await lerArquivoProdutos(file));
    } catch (e) {
      setErro(
        e instanceof Error ? e.message : "Não foi possível ler o arquivo."
      );
    } finally {
      setLendo(false);
    }
  }

  function confirmar() {
    if (!plano || plano.erros || !quantidade || lendo) return;
    setErro("");
    const resultado = aplicar(plano);
    if (!resultado.sucesso) {
      setErro(resultado.mensagem);
      return;
    }
    onAplicado(resultado.novos, resultado.atualizados);
  }

  return (
    <dialog
      ref={dialogo}
      aria-labelledby="titulo-importacao-csv"
      onCancel={(event) => {
        event.preventDefault();
        onCancelar();
      }}
      className="fixed inset-0 m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-0 text-foreground shadow-xl backdrop:bg-black/50"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <FileSpreadsheet
            className="shrink-0 text-primary"
            size={24}
          />
          <div>
            <h2
              id="titulo-importacao-csv"
              className="text-lg font-semibold"
            >
              Importar produtos
            </h2>
            <p className="text-xs text-gray-500">
              CSV • prévia antes de salvar
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Fechar importação"
          onClick={onCancelar}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
        >
          <X size={20} />
        </button>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
          <div>
            <h3 className="text-sm font-semibold">Modelo de importação</h3>
            <p className="mt-1 text-xs text-gray-500">
              Baixe o modelo, remova o exemplo e preencha seus produtos.
              Preserve os zeros iniciais dos códigos.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              baixarCsv("modelo-produtos-a7.csv", gerarModeloCsv())
            }
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium hover:border-primary"
          >
            <Download size={17} /> Baixar modelo
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm font-medium">
            <span>Modo de importação</span>
            <select
              value={modo}
              disabled={lendo}
              onChange={(e) => {
                setModo(e.target.value as ModoImportacao);
                setPagina(1);
                setSomenteErros(false);
                setErro("");
              }}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary"
            >
              <option value="ambos">Cadastrar e atualizar</option>
              <option value="novos">Apenas novos produtos</option>
              <option value="atualizar">Apenas atualizar existentes</option>
            </select>
          </label>
          <label className="space-y-2 text-sm font-medium">
            <span>Arquivo CSV (até 5 MB)</span>
            <span className="flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-3 hover:border-primary focus-within:border-primary">
              <Upload
                size={18}
                className="shrink-0 text-primary"
              />
              <span className="min-w-0 flex-1 truncate text-sm">
                {lendo ? "Lendo arquivo..." : arquivo || "Selecionar arquivo"}
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                disabled={lendo}
                className="sr-only"
                onChange={(e) => {
                  const file = e.currentTarget.files?.[0];
                  e.currentTarget.value = "";
                  if (file) void carregar(file);
                }}
              />
            </span>
          </label>
        </div>
        <p className="text-xs leading-relaxed text-gray-500">
          O código identifica o produto. Campos vazios não alteram cadastros
          existentes. Novos produtos ficam inativos e fora do catálogo, salvo se
          o CSV indicar o contrário. Fotos e especificações existentes são
          preservadas.
        </p>
        {erro && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {erro}
          </p>
        )}

        {plano && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ["Novos", plano.novos, "text-green-600"],
                ["Atualizações", plano.atualizados, "text-primary"],
                ["Ignorados", plano.ignorados, "text-gray-500"],
                ["Com erro", plano.erros, "text-red-600"],
              ].map(([titulo, valor, classe]) => (
                <div
                  key={titulo}
                  className="rounded-xl border border-gray-200 p-3"
                >
                  <p className="text-xs text-gray-500">{titulo}</p>
                  <p className={`mt-1 text-xl font-semibold ${classe}`}>
                    {valor}
                  </p>
                </div>
              ))}
            </div>
            {plano.documento.ignoradas.length > 0 && (
              <p className="break-words text-xs text-gray-500">
                Colunas não importadas: {plano.documento.ignoradas.join(", ")}.
              </p>
            )}
            {plano.erros > 0 && (
              <p
                role="alert"
                className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
              >
                Corrija as linhas com erro e envie o CSV novamente. Nenhum
                produto será salvo enquanto houver erros.
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">
                Pré-visualização ({plano.linhas.length} linhas)
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs text-gray-500">
                  <input
                    type="checkbox"
                    checked={somenteErros}
                    onChange={(e) => {
                      setSomenteErros(e.target.checked);
                      setPagina(1);
                    }}
                    className="accent-primary"
                  />{" "}
                  Só erros
                </label>
                <button
                  type="button"
                  onClick={() =>
                    baixarCsv(
                      "relatorio-importacao-a7.csv",
                      gerarRelatorioCsv(plano)
                    )
                  }
                  className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs hover:border-primary"
                >
                  <Download size={15} /> Baixar relatório
                </button>
              </div>
            </div>
            <div className="max-h-72 overflow-auto rounded-xl border border-gray-200">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="sticky top-0 bg-gray-50 text-gray-500">
                  <tr>
                    {["Linha", "Código", "Produto", "Situação", "Mensagem"].map(
                      (c) => (
                        <th
                          key={c}
                          scope="col"
                          className="p-3"
                        >
                          {c}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {lista
                    .slice((paginaAtual - 1) * 50, paginaAtual * 50)
                    .map((l) => (
                      <tr
                        key={l.linha}
                        className="border-t border-gray-100"
                      >
                        <td className="p-3">{l.linha}</td>
                        <td className="p-3 font-medium">{l.codigo || "—"}</td>
                        <td className="max-w-56 break-words p-3">
                          {l.nome || "—"}
                        </td>
                        <td
                          className={`whitespace-nowrap p-3 font-medium ${status[l.situacao].classe}`}
                        >
                          {status[l.situacao].texto}
                        </td>
                        <td className="p-3 text-gray-500">{l.mensagem}</td>
                      </tr>
                    ))}
                  {!lista.length && (
                    <tr>
                      <td
                        colSpan={5}
                        className="p-4 text-center text-gray-500"
                      >
                        Nenhuma linha com esse status.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {paginas > 1 && (
              <div className="flex items-center justify-end gap-2 text-xs">
                <button
                  type="button"
                  disabled={paginaAtual === 1}
                  onClick={() => setPagina(paginaAtual - 1)}
                  className="rounded-lg border border-gray-200 px-3 py-2 disabled:opacity-40"
                >
                  Anterior
                </button>
                <span>
                  Página {paginaAtual} de {paginas}
                </span>
                <button
                  type="button"
                  disabled={paginaAtual === paginas}
                  onClick={() => setPagina(paginaAtual + 1)}
                  className="rounded-lg border border-gray-200 px-3 py-2 disabled:opacity-40"
                >
                  Próxima
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 bg-white px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={onCancelar}
          className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium"
        >
          Cancelar
        </button>
        <button
          type="button"
          disabled={!plano || !!plano.erros || !quantidade || lendo}
          onClick={confirmar}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Upload size={18} /> Importar {quantidade}{" "}
          {quantidade === 1 ? "produto" : "produtos"}
        </button>
      </div>
    </dialog>
  );
}

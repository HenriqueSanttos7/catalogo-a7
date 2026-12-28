import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ListChecks, X } from "lucide-react";
import type { Produto } from "../../types/Produto";
import type { Categoria } from "../../types/Categoria";
import { useProdutosStore } from "../../stores/produtosStore";
import {
  lerPercentualMassa, prepararEdicaoMassa,
  type AlteracoesEmMassa, type CampoBooleanoMassa, type PlanoEdicaoMassa,
} from "../../utils/edicaoProdutosMassa";

interface Props {
  produtos: Produto[];
  categorias: Categoria[];
  podeEditar: boolean;
  podePrecos: boolean;
  onCancelar: () => void;
  onAplicado: (quantidade: number) => void;
}

const campo = "mt-1.5 w-full min-w-0 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary";
const botaoSecundario = "rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-gray-50";
const botaoPrincipal = "rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-hover";
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const opcoesEdicao: { campo: CampoBooleanoMassa; titulo: string; sim: string; nao: string }[] = [
  { campo: "ativo", titulo: "Situação", sim: "Ativar", nao: "Desativar" },
  { campo: "disponivelEcommerce", titulo: "Exibição no catálogo", sim: "Exibir", nao: "Ocultar" },
  { campo: "disponivelVenda", titulo: "Disponibilidade para venda", sim: "Permitir", nao: "Bloquear" },
  { campo: "novidade", titulo: "Novidades", sim: "Adicionar", nao: "Remover" },
  { campo: "destaque", titulo: "Destaques", sim: "Adicionar", nao: "Remover" },
];
const opcaoPromocao = { campo: "promocaoSite" as const, titulo: "Oferta exclusiva do site", sim: "Ativar", nao: "Desativar" };

export default function EdicaoProdutosMassa({ produtos, categorias, podeEditar, podePrecos, onCancelar, onAplicado }: Props) {
  const [alteracoes, setAlteracoes] = useState<AlteracoesEmMassa>({});
  const [percentual, setPercentual] = useState("");
  const [plano, setPlano] = useState<PlanoEdicaoMassa | null>(null);
  const [erro, setErro] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const tituloId = useId();
  const descricaoId = useId();
  const resumoRef = useRef<HTMLHeadingElement>(null);
  const aplicar = useProdutosStore((state) => state.aplicarEdicaoEmMassa);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const anterior = document.activeElement;
    if (!dialog.open) dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = overflow;
      if (anterior instanceof HTMLElement && anterior.isConnected) anterior.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (plano) resumoRef.current?.focus({ preventScroll: true });
  }, [plano]);

  function revisar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = { ...alteracoes, percentual: lerPercentualMassa(percentual) };
    const resultado = prepararEdicaoMassa(produtos, produtos.map((p) => p.id), dados, categorias, { editar: podeEditar, precos: podePrecos });
    if (!resultado.sucesso) {
      setErro(resultado.mensagem);
      return;
    }
    setErro("");
    setPlano(resultado.plano);
  }

  function confirmar() {
    if (!plano) return;
    const resultado = aplicar(plano);
    if (!resultado.sucesso) {
      setErro(resultado.mensagem);
      return;
    }
    onAplicado(resultado.quantidade);
  }

  function seletor(opcao: (typeof opcoesEdicao)[number]) {
    const valor = alteracoes[opcao.campo];
    return (
      <label key={opcao.campo} className="text-sm font-medium">
        {opcao.titulo}
        <select
          value={valor === undefined ? "" : valor ? "sim" : "nao"}
          onChange={(e) => {
            const novo = e.target.value;
            setAlteracoes((anterior) => ({ ...anterior, [opcao.campo]: novo === "" ? undefined : novo === "sim" }));
            setErro("");
          }}
          className={campo}
        >
          <option value="">Manter como está</option>
          <option value="sim">{opcao.sim}</option>
          <option value="nao">{opcao.nao}</option>
        </select>
      </label>
    );
  }

  const resumo: { titulo: string; valor: string }[] = [];
  if (plano) {
    const dados = plano.alteracoes;
    if (dados.categoria !== undefined) {
      resumo.push({ titulo: "Categoria", valor: categorias.find((c) => c.slug === dados.categoria)?.nome ?? dados.categoria });
    }
    for (const opcao of [...opcoesEdicao, opcaoPromocao]) {
      const valor = dados[opcao.campo];
      if (valor !== undefined) resumo.push({ titulo: opcao.titulo, valor: valor ? opcao.sim : opcao.nao });
    }
    if (dados.percentual !== undefined) {
      resumo.push({ titulo: "Reajuste dos preços", valor: `${dados.percentual > 0 ? "+" : ""}${dados.percentual.toLocaleString("pt-BR")}%` });
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={tituloId}
      aria-describedby={descricaoId}
      onCancel={(e) => { e.preventDefault(); onCancelar(); }}
      className="fixed inset-0 m-auto w-[calc(100%-24px)] max-w-2xl max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-0 text-foreground shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      style={{ animation: "none" }}
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="shrink-0 rounded-xl bg-primary/10 p-2.5 text-primary">
              <ListChecks size={23} aria-hidden="true" />
            </div>
            <div>
              <h2 id={tituloId} className="text-lg font-semibold sm:text-xl">Editar produtos em massa</h2>
              <p id={descricaoId} className="mt-1 text-sm text-gray-500">{plano?.originais.length ?? produtos.length} produtos selecionados</p>
            </div>
          </div>
          <button type="button" aria-label="Fechar edição em massa" onClick={onCancelar} className="shrink-0 rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X size={20} aria-hidden="true" /></button>
        </div>
      </div>

      {plano ? (
        <div className="space-y-5 p-5 sm:p-6">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <h3 ref={resumoRef} tabIndex={-1} className="font-semibold outline-none">Confirme as alterações</h3>
            <p className="mt-1 text-sm text-gray-500">
              {plano.mudancas.length} {plano.mudancas.length === 1 ? "produto será alterado" : "produtos serão alterados"}.
              {plano.originais.length > plano.mudancas.length && ` ${plano.originais.length - plano.mudancas.length} já possuem esses valores.`}
            </p>
            <dl className="mt-3 space-y-2">
              {resumo.map((item) => (
                <div key={item.titulo} className="flex flex-wrap justify-between gap-2 text-sm">
                  <dt className="text-gray-500">{item.titulo}</dt>
                  <dd className="font-medium">{item.valor}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold">Prévia dos produtos</h3>
            <ul className="max-h-64 divide-y divide-gray-100 overflow-y-auto rounded-xl border border-gray-200">
              {plano.mudancas.slice(0, 20).map(({ anterior, novo }) => (
                <li key={anterior.id} className="px-3 py-2.5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="min-w-0 break-words font-medium">{anterior.nome}</span>
                    <span className="text-xs text-gray-500">Cód. {anterior.codigo}</span>
                  </div>
                  {plano.alteracoes.percentual !== undefined && (
                    <div className="mt-1 space-y-1 text-xs text-gray-500">
                      <p>Preço: {moeda.format(anterior.preco)} → <strong className="text-primary">{moeda.format(novo.preco)}</strong></p>
                      {anterior.precoAntigo !== undefined && novo.precoAntigo !== undefined && <p>Preço antigo: {moeda.format(anterior.precoAntigo)} → {moeda.format(novo.precoAntigo)}</p>}
                      {anterior.precoCrediario !== undefined && novo.precoCrediario !== undefined && <p>Crediário: {moeda.format(anterior.precoCrediario)} → {moeda.format(novo.precoCrediario)}</p>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {plano.mudancas.length > 20 && (
              <p className="mt-2 text-xs text-gray-500">Prévia dos primeiros 20 de {plano.mudancas.length} produtos que serão alterados.</p>
            )}
          </div>

          {erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{erro}</p>}
          <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
            <button type="button" onClick={() => { setPlano(null); setErro(""); }} className={botaoSecundario}>Voltar</button>
            <button type="button" onClick={confirmar} className={botaoPrincipal}>Confirmar alterações ({plano.mudancas.length})</button>
          </div>
        </div>
      ) : (
        <form onSubmit={revisar} className="space-y-5 p-5 sm:p-6">
          <p className="text-sm text-gray-500">Preencha somente os campos que deseja modificar. Os demais serão preservados.</p>

          {podeEditar && (
            <fieldset className="space-y-3">
              <legend className="mb-2 text-sm font-semibold">Cadastro e catálogo</legend>
              <label className="block text-sm font-medium">Categoria
                <select value={alteracoes.categoria ?? ""} onChange={(e) => {
                  setAlteracoes((anterior) => ({ ...anterior, categoria: e.target.value || undefined }));
                  setErro("");
                }} className={campo}>
                  <option value="">Manter como está</option>
                  {categorias.filter((c) => c.ativo).map((c) => <option key={c.id} value={c.slug}>{c.nome}</option>)}
                </select>
              </label>
              <div className="grid gap-3 sm:grid-cols-2">{opcoesEdicao.map(seletor)}</div>
            </fieldset>
          )}

          {podePrecos && (
            <fieldset className="space-y-3 border-t border-gray-100 pt-4">
              <legend className="mb-2 text-sm font-semibold">Preços e ofertas</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {seletor(opcaoPromocao)}
                <label className="text-sm font-medium">Reajuste percentual (%)
                  <input
                    type="text"
                    value={percentual}
                    onChange={(e) => { setPercentual(e.target.value); setErro(""); }}
                    placeholder="Ex.: 10 ou -10"
                    className={campo}
                  />
                </label>
              </div>
              <p className="text-xs leading-relaxed text-gray-500">
                Valor positivo aumenta; negativo reduz. O percentual é aplicado ao preço atual, antigo e crediário que já estiverem cadastrados.
              </p>
            </fieldset>
          )}

          {erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{erro}</p>}
          <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
            <button type="button" onClick={onCancelar} className={botaoSecundario}>Cancelar</button>
            <button type="submit" className={botaoPrincipal}>Revisar alterações</button>
          </div>
        </form>
      )}
    </dialog>
  );
}

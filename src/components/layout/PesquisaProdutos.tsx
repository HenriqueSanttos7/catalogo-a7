import { obterConfiguracaoComercial, unidadeProduto } from "../../utils/regrasComerciais";
import { obterConfiguracaoEstoque, ordenarDisponibilidade } from "../../utils/politicaEstoque";
import { rotaProduto } from "../../utils/seoCatalogo";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useProdutos } from "../../hooks/useProdutos";
import { useFuncionalidades } from "../../hooks/useFuncionalidades";
import { useEmpresaStore } from "../../stores/empresaStore";
import { obterConfiguracaoCards } from "../../utils/configuracaoCards";
import { buscarProdutos } from "../../utils/buscarProdutos";
import ImagemProduto from "../ui/ImagemProduto";

interface Props {
  onFechar: () => void;
}

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const LIMITE = 6;

export default function PesquisaProdutos({ onFechar }: Props) {
  const [busca, setBusca] = useState("");
  const [indice, setIndice] = useState(-1);
  const navigate = useNavigate();
  const produtos = useProdutos();
  const funcionalidades = useFuncionalidades();
  const configuracao = useEmpresaStore((state) => state.configuracoes.cardsProduto);
  const card = obterConfiguracaoCards(configuracao);
  const comercial = obterConfiguracaoComercial(useEmpresaStore((s) => s.configuracoes.comercial));
  const estoque = useEmpresaStore((state) => state.configuracoes.estoque);
  const resultados = useMemo(() => busca.trim() ? ordenarDisponibilidade(buscarProdutos(produtos, busca), obterConfiguracaoEstoque(estoque)) : [], [produtos, busca, estoque]);
  const sugestoes = resultados.slice(0, LIMITE);
  const listaId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const temBusca = Boolean(busca.trim());

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    function fecharFora(evento: PointerEvent) {
      if (!(evento.target instanceof Element)) return;
      if (ref.current?.contains(evento.target) || evento.target.closest("[data-a7-pesquisa-toggle]")) return;
      onFechar();
    }
    document.addEventListener("pointerdown", fecharFora);
    return () => document.removeEventListener("pointerdown", fecharFora);
  }, [onFechar]);

  function todos() {
    const termo = busca.trim();
    if (!termo) return;
    onFechar();
    navigate(`/produtos?busca=${encodeURIComponent(termo)}`, { state: { pesquisaGlobal: Date.now() } });
  }

  function abrirProduto(id: number) {
    onFechar();
    const produto = produtos.find((p) => p.id === id);
    navigate(produto ? rotaProduto(produto) : `/produto/${id}`);
  }

  return (
    <div ref={ref} className="relative pb-4">
      <form
        onSubmit={(evento) => {
          evento.preventDefault();
          const selecionado = sugestoes[indice];
          if (selecionado) abrirProduto(selecionado.id);
          else todos();
        }}
        className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white/80 px-3 py-3 sm:gap-3 sm:px-4"
      >
        <Search size={20} className="shrink-0 text-gray-400" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          autoComplete="off"
          placeholder="Buscar por nome, código ou marca..."
          aria-label="Buscar produtos"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={temBusca}
          aria-controls={temBusca ? listaId : undefined}
          aria-activedescendant={sugestoes[indice] ? `${listaId}-${indice}` : undefined}
          value={busca}
          onChange={(evento) => {
            setBusca(evento.target.value);
            setIndice(-1);
          }}
          onKeyDown={(evento) => {
            if (evento.key === "Escape") {
              evento.preventDefault();
              onFechar();
              return;
            }
            if (!sugestoes.length || (evento.key !== "ArrowDown" && evento.key !== "ArrowUp")) return;
            evento.preventDefault();
            const proximo = evento.key === "ArrowDown"
              ? (indice + 1) % sugestoes.length
              : indice <= 0 ? sugestoes.length - 1 : indice - 1;
            setIndice(proximo);
            document.getElementById(`${listaId}-${proximo}`)?.scrollIntoView({ block: "nearest" });
          }}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none [&::-webkit-search-cancel-button]:appearance-none"
        />
        {busca && (
          <button type="button" onClick={() => { setBusca(""); setIndice(-1); inputRef.current?.focus(); }} aria-label="Limpar pesquisa" className="shrink-0 rounded-md p-1 text-gray-500 hover:text-primary">
            <X size={17} />
          </button>
        )}
        <button type="submit" disabled={!temBusca} className="shrink-0 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50 sm:px-4">Buscar</button>
      </form>

      {temBusca && (
        <div className="absolute inset-x-0 top-[calc(100%-8px)] z-50 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
          <p role="status" aria-live="polite" className="border-b border-gray-100 px-4 py-3 text-xs text-gray-500">
            {resultados.length === 0 ? "Nenhum produto encontrado" : `${resultados.length} ${resultados.length === 1 ? "produto encontrado" : "produtos encontrados"}`}
          </p>
          <ul id={listaId} role="listbox" aria-label="Sugestões de produtos" className="max-h-[40dvh] overflow-y-auto overscroll-contain py-1 sm:max-h-[50dvh]">
            {sugestoes.map((produto, i) => (
              <li key={produto.id} role="presentation">
                <button
                  id={`${listaId}-${i}`}
                  type="button"
                  role="option"
                  aria-selected={i === indice}
                  tabIndex={-1}
                  onClick={() => abrirProduto(produto.id)}
                  onMouseDown={(evento) => evento.preventDefault()}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${i === indice ? "bg-primary/10" : "hover:bg-gray-50"}`}
                >
                  <ImagemProduto src={produto.imagem} alt="" className="h-12 w-12 shrink-0 rounded-lg border border-gray-100 bg-white object-contain p-1" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{produto.nome}</span>
                    <span className="mt-1 block truncate text-xs text-gray-500">{[card.marca ? produto.marca : "", card.codigo && produto.codigo ? `Cód. ${produto.codigo}` : ""].filter(Boolean).join(" · ")}</span>
                  </span>
                  {funcionalidades.exibirPrecos && card.preco && <span className="shrink-0 text-sm font-semibold text-primary">{produto.precoSobConsulta ? comercial.mensagemPrecoConsulta : moeda.format(produto.preco) + (comercial.exibirUnidade ? " / " + unidadeProduto(produto) : "")}</span>}
                  <ArrowRight size={15} aria-hidden="true" className="hidden shrink-0 text-gray-400 sm:block" />
                </button>
              </li>
            ))}
          </ul>
          {!resultados.length && <p className="px-4 pb-4 text-sm text-gray-500">Tente outro nome, marca, referência ou código.</p>}
          {resultados.length > 0 && (
            <button type="button" onClick={todos} className="flex w-full items-center justify-center gap-2 border-t border-gray-100 px-4 py-3 text-sm font-medium text-primary hover:bg-primary/10">
              Ver todos os resultados <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

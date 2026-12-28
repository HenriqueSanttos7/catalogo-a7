import ImagemProduto from "../../components/ui/ImagemProduto";
import { useState } from "react";
import { useOrdenacao } from "../../hooks/useOrdenacao";
import { moverPara } from "../../utils/reordenarLista";
import { ArrowDown, ArrowUp, LayoutGrid, Pencil, Plus, Save, Trash2, X, GripVertical } from "lucide-react";
import { toast } from "sonner";

import { useVitrinesStore } from "../../stores/vitrinesStore";
import { useProdutosStore } from "../../stores/produtosStore";
import { useCategoriasStore } from "../../stores/categoriasStore";
import type { Vitrine } from "../../types/Vitrine";

const classeInput = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary";

const tiposVitrine = [
  { valor: "destaques", nome: "Produtos em destaque" },
  { valor: "novidades", nome: "Novidades" },
  { valor: "promocoes", nome: "Promoções" },
  { valor: "categoria", nome: "Categoria" },
  { valor: "personalizada", nome: "Seleção personalizada" },
] as const;

export default function VitrinesAdmin() {
  const vitrines = useVitrinesStore((state) => state.vitrines);
  const salvarVitrine = useVitrinesStore((state) => state.salvarVitrine);
  const removerVitrine = useVitrinesStore((state) => state.removerVitrine);
  const alternarStatus = useVitrinesStore((state) => state.alternarStatus);
  const moverVitrine = useVitrinesStore((state) => state.moverVitrine);
  const reordenarVitrine = useVitrinesStore((state) => state.reordenarVitrine);

  const produtos = useProdutosStore((state) => state.produtos);
  const categorias = useCategoriasStore((state) => state.categorias);

  const [editando, setEditando] = useState<Vitrine | null>(null);
  const ordenacao = useOrdenacao(reordenarVitrine, !!editando);
  const ordenacaoProdutos = useOrdenacao((origem, destino) => {
    setEditando((anterior) => {
      if (!anterior) return anterior;
      const ids = anterior.produtosIds ?? [];
      return { ...anterior, produtosIds: moverPara(ids, ids.indexOf(origem), ids.indexOf(destino)) };
    });
  }, !editando);

  const lista = [...vitrines].sort((a, b) => a.ordem - b.ordem);
  const vitrineExistente = vitrines.some((item) => item.id === editando?.id);

  function novaVitrine() {
    setEditando({
      id: Date.now(),
      titulo: "",
      subtitulo: "",
      tipo: "destaques",
      link: "/destaques",
      limite: 12,
      ativo: true,
      ordem: Math.max(0, ...vitrines.map((item) => item.ordem)) + 1,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function atualizarTipo(tipo: Vitrine["tipo"]) {
    setEditando((anterior) =>
      anterior
        ? {
            ...anterior,
            tipo,
            categoria: tipo === "categoria" ? anterior.categoria || categorias.find((item) => item.ativo)?.slug : undefined,
            produtosIds: anterior.produtosIds || [],
            link:
              tipo === "destaques"
                ? "/destaques"
                : tipo === "novidades"
                  ? "/novidades"
                  : tipo === "categoria"
                    ? anterior.categoria
                      ? `/categoria/${anterior.categoria}`
                      : "/produtos"
                    : tipo === "promocoes"
                      ? "/produtos"
                      : undefined,
          }
        : anterior,
    );
  }

  function atualizarCategoria(slug: string) {
    setEditando((anterior) =>
      anterior
        ? {
            ...anterior,
            categoria: slug,
            link: `/categoria/${slug}`,
          }
        : anterior,
    );
  }

  function alternarProduto(id: number) {
    setEditando((anterior) => {
      if (!anterior) return anterior;

      const selecionados = anterior.produtosIds || [];
      return {
        ...anterior,
        produtosIds: selecionados.includes(id)
          ? selecionados.filter((produtoId) => produtoId !== id)
          : [...selecionados, id],
      };
    });
  }

  function salvar() {
    if (!editando) return;

    if (!editando.titulo.trim()) {
      toast.warning("Informe o título da vitrine.");
      return;
    }

    if (!Number.isFinite(editando.limite) || editando.limite < 1 || editando.limite > 50) {
      toast.warning("Informe um limite entre 1 e 50 produtos.");
      return;
    }

    if (editando.tipo === "categoria" && !editando.categoria) {
      toast.warning("Selecione uma categoria.");
      return;
    }

    if (editando.tipo === "personalizada" && (!editando.produtosIds || editando.produtosIds.length === 0)) {
      toast.warning("Selecione pelo menos um produto.");
      return;
    }

    if (
      editando.link &&
      (!editando.link.startsWith("/") ||
        editando.link.startsWith("//") ||
        editando.link.includes("\\"))
    ) {
      toast.warning("Informe um link interno válido.");
      return;
    }

    try {
      salvarVitrine({
        ...editando,
        titulo: editando.titulo.trim(),
        subtitulo: editando.subtitulo?.trim() || undefined,
        limite: Math.floor(editando.limite),
      });
      setEditando(null);
      toast.success("Vitrine salva com sucesso!");
    } catch {
      toast.error("Não foi possível salvar. Verifique o armazenamento.");
    }
  }

  function excluir(vitrine: Vitrine) {
    if (window.confirm(`Excluir a vitrine "${vitrine.titulo}"?`)) {
      removerVitrine(vitrine.id);
      if (editando?.id === vitrine.id) setEditando(null);
      toast.success("Vitrine removida!");
    }
  }

  function nomeTipo(tipo: Vitrine["tipo"]) {
    return tiposVitrine.find((item) => item.valor === tipo)?.nome || tipo;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Vitrines</h1>
          <p className="mt-2 text-sm text-gray-500">Organize as seções de produtos da página inicial.</p>
        </div>

        <button type="button" onClick={novaVitrine} disabled={!!editando} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50">
          <Plus size={20} />
          Nova vitrine
        </button>
      </div>

      {editando && (
        <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 md:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{vitrineExistente ? "Editar vitrine" : "Nova vitrine"}</h2>
            <button type="button" aria-label="Fechar formulário" onClick={() => setEditando(null)} className="rounded-full p-2 hover:bg-gray-100">
              <X size={22} />
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="block space-y-2">
              <span className="text-sm font-medium">Título</span>
              <input value={editando.titulo} onChange={(event) => setEditando({ ...editando, titulo: event.target.value })} placeholder="Ex.: Nossas novidades" className={classeInput} />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">Subtítulo</span>
              <input value={editando.subtitulo || ""} onChange={(event) => setEditando({ ...editando, subtitulo: event.target.value })} placeholder="Ex.: Confira os lançamentos" className={classeInput} />
            </label>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <label className="block space-y-2">
              <span className="text-sm font-medium">Tipo de vitrine</span>
              <select value={editando.tipo} onChange={(event) => atualizarTipo(event.target.value as Vitrine["tipo"])} className={classeInput}>
                {tiposVitrine.map((tipo) => (
                  <option key={tipo.valor} value={tipo.valor}>{tipo.nome}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">Limite de produtos</span>
              <input type="number" min="1" max="50" value={editando.limite} onChange={(event) => setEditando({ ...editando, limite: Number(event.target.value) })} className={classeInput} />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">Link “Ver todos”</span>
              <input value={editando.link || ""} onChange={(event) => setEditando({ ...editando, link: event.target.value })} placeholder="/produtos" className={classeInput} />
            </label>
          </div>

          {editando.tipo === "categoria" && (
            <label className="block max-w-md space-y-2">
              <span className="text-sm font-medium">Categoria</span>
              <select value={editando.categoria || ""} onChange={(event) => atualizarCategoria(event.target.value)} className={classeInput}>
                <option value="">Selecione uma categoria</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.slug}>{categoria.nome}</option>
                ))}
              </select>
            </label>
          )}

          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium">
                {editando.tipo === "personalizada"
                  ? "Produtos da vitrine"
                  : "Produtos adicionais (seleção manual)"}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {editando.tipo === "personalizada"
                  ? `${editando.produtosIds?.length || 0} produto(s) selecionado(s)`
                  : "Adicione produtos específicos além dos selecionados automaticamente."}
              </p>
            </div>

            <div className="grid max-h-80 gap-2 overflow-y-auto rounded-xl border border-gray-200 p-3 sm:grid-cols-2">
              {produtos.map((produto) => {
                const selecionado = editando.produtosIds?.includes(produto.id);
                return (
                  <label key={produto.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-2 ${selecionado ? "border-primary bg-primary/5" : "border-gray-100"}`}>
                    <input type="checkbox" checked={!!selecionado} onChange={() => alternarProduto(produto.id)} className="h-4 w-4 accent-primary" />
                    {produto.imagem ? (
                      <ImagemProduto src={produto.imagem} alt="" className="h-10 w-10 rounded-lg bg-gray-50 object-contain" />
                    ) : (
                      <div className="h-10 w-10 rounded-lg bg-gray-100" />
                    )}
                    <span className="min-w-0 truncate text-sm">{produto.nome}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {!!editando.produtosIds?.length && (
            <div className="space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-3">
              <p className="text-sm font-semibold">Ordem dos produtos selecionados</p>
              <p className="text-xs text-gray-500">Arraste para definir a ordem de exibição. Na vitrine automática, os selecionados aparecem primeiro.</p>
              {editando.produtosIds.map((id, indice, ids) => {
                const produto = produtos.find((item) => item.id === id);
                return (
                  <div key={id} {...ordenacaoProdutos.item(id)} className={`flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-2${ordenacaoProdutos.destaque(id)}`}>
                    <button type="button" tabIndex={-1} aria-label="Arrastar produto" {...ordenacaoProdutos.alca(id)} className="touch-none cursor-grab select-none p-2 text-gray-500">
                      <GripVertical size={18} />
                    </button>
                    <span className="min-w-0 flex-1 truncate text-sm">{produto?.nome ?? `Produto ${id} (não encontrado)`}</span>
                    <button type="button" aria-label="Subir produto" disabled={indice === 0} onClick={() => setEditando((anterior) => anterior ? { ...anterior, produtosIds: moverPara(anterior.produtosIds ?? [], indice, indice - 1) } : anterior)} className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-30"><ArrowUp size={16} /></button>
                    <button type="button" aria-label="Descer produto" disabled={indice === ids.length - 1} onClick={() => setEditando((anterior) => anterior ? { ...anterior, produtosIds: moverPara(anterior.produtosIds ?? [], indice, indice + 1) } : anterior)} className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-30"><ArrowDown size={16} /></button>
                    <button type="button" aria-label="Remover da seleção" onClick={() => alternarProduto(id)} className="rounded-lg p-2 text-red-500 hover:bg-red-50"><X size={16} /></button>
                  </div>
                );
              })}
            </div>
          )}

          {editando.tipo === "personalizada" && (
            <div className="space-y-3">
              <p className="text-xs text-gray-500">Nesta vitrine, a seleção manual define exatamente quais produtos serão exibidos.</p>
            </div>
          )}

          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" checked={editando.ativo} onChange={(event) => setEditando({ ...editando, ativo: event.target.checked })} className="h-4 w-4 accent-primary" />
            Vitrine ativa
          </label>

          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setEditando(null)} className="rounded-xl border border-gray-200 px-5 py-3 text-sm">Cancelar</button>
            <button type="button" onClick={salvar} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover">
              <Save size={18} />
              Salvar vitrine
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {lista.length > 1 && <p className="text-xs text-gray-500">Segure a alça e arraste para a nova posição. Você também pode usar as setas.</p>}
        {lista.map((vitrine, index) => (
          <article key={vitrine.id} {...ordenacao.item(vitrine.id)} className={`rounded-2xl border border-gray-200 bg-white p-4 transition-shadow${ordenacao.destaque(vitrine.id)}`}>
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <LayoutGrid size={24} strokeWidth={1.6} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-semibold">{vitrine.titulo}</h2>
                <p className="mt-1 text-xs text-gray-500">{nomeTipo(vitrine.tipo)} · até {vitrine.limite} produtos</p>
              </div>
              <button type="button" disabled={!!editando} role="switch" aria-label={`Ativar vitrine ${vitrine.titulo}`} aria-checked={vitrine.ativo} onClick={() => alternarStatus(vitrine.id)} className={`rounded-full px-3 py-1 text-xs font-medium disabled:opacity-50 ${vitrine.ativo ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                {vitrine.ativo ? "Ativa" : "Inativa"}
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
              <div className="flex items-center gap-1">
                <button type="button" tabIndex={-1} disabled={!!editando} aria-label="Arrastar para ordenar" title="Segure e arraste para ordenar" {...ordenacao.alca(vitrine.id)} className="touch-none cursor-grab select-none rounded-lg p-2 text-gray-500 hover:bg-gray-100 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-30">
                  <GripVertical size={20} />
                </button>
                <span className="text-xs text-gray-500">Posição {index + 1}</span>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" aria-label="Mover para cima" disabled={index === 0 || !!editando} onClick={() => moverVitrine(vitrine.id, -1)} className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-30">
                  <ArrowUp size={18} />
                </button>
                <button type="button" aria-label="Mover para baixo" disabled={index === lista.length - 1 || !!editando} onClick={() => moverVitrine(vitrine.id, 1)} className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-30">
                  <ArrowDown size={18} />
                </button>
                <button type="button" aria-label="Editar vitrine" disabled={!!editando} onClick={() => { setEditando({ ...vitrine, produtosIds: vitrine.produtosIds ? [...vitrine.produtosIds] : undefined }); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-lg p-2 text-primary hover:bg-primary/10 disabled:opacity-30">
                  <Pencil size={18} />
                </button>
                <button type="button" aria-label="Excluir vitrine" disabled={!!editando} onClick={() => excluir(vitrine)} className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-30">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </article>
        ))}

        {lista.length === 0 && (
          <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white py-16 text-center">
            <LayoutGrid size={48} strokeWidth={1} className="text-gray-300" />
            <h2 className="mt-4 font-semibold">Nenhuma vitrine cadastrada</h2>
            <p className="mt-2 text-sm text-gray-500">Cadastre sua primeira vitrine.</p>
          </div>
        )}
      </div>
    </section>
  );
}

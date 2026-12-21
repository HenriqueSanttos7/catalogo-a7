import { useState } from "react";
import { useOrdenacao } from "../../hooks/useOrdenacao";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Save, X, Image, Shapes, LayoutGrid, GripVertical } from "lucide-react";
import { toast } from "sonner";

import UploadImagem from "../../components/admin/UploadImagem";
import SeletorIcone from "../../components/admin/SeletorIcone";
import ImagemCategoria from "../../components/catalog/ImagemCategoria";

import { useCategoriasStore } from "../../stores/categoriasStore";
import { useProdutosStore } from "../../stores/produtosStore";
import type { Categoria } from "../../types/Categoria";

const classeInput = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary";

function gerarSlug(nome: string) {
  return nome
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CategoriasAdmin() {
  const produtos = useProdutosStore((state) => state.produtos);

  const categorias = useCategoriasStore((state) => state.categorias);
  const salvarCategoria = useCategoriasStore((state) => state.salvarCategoria);
  const removerCategoria = useCategoriasStore((state) => state.removerCategoria);
  const alternarStatus = useCategoriasStore((state) => state.alternarStatus);
  const moverCategoria = useCategoriasStore((state) => state.moverCategoria);
  const reordenarCategoria = useCategoriasStore((state) => state.reordenarCategoria);

  const [editando, setEditando] = useState<Categoria | null>(null);
  const ordenacao = useOrdenacao(reordenarCategoria, !!editando);

  const lista = [...categorias].sort((a, b) => a.ordem - b.ordem);

  const categoriaExistente = categorias.some((item) => item.id === editando?.id);

  function quantidadeProdutos(slug: string) {
    return produtos.filter((produto) => produto.categoria === slug).length;
  }

  function novaCategoria() {
    setEditando({
      id: Date.now(),
      nome: "",
      slug: "",
      imagem: "",
      tipoVisual: "icone",
      icone: "grid",
      ativo: true,
      ordem: Math.max(0, ...categorias.map((item) => item.ordem)) + 1,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function atualizarNome(nome: string) {
    setEditando((anterior) => {
      if (!anterior) return anterior;

      return {
        ...anterior,
        nome,
        slug: categoriaExistente ? anterior.slug : gerarSlug(nome),
      };
    });
  }

  function salvar() {
    if (!editando) return;

    if (!editando.nome.trim() || !editando.slug) {
      toast.warning("Informe o nome da categoria.");
      return;
    }

    const duplicada = categorias.some((item) => item.slug === editando.slug && item.id !== editando.id);

    if (duplicada) {
      toast.warning("Já existe uma categoria com esse slug.");
      return;
    }

    if (editando.tipoVisual === "imagem" && !editando.imagem) {
      toast.warning("Selecione uma imagem.");
      return;
    }

    try {
      salvarCategoria({
        ...editando,
        nome: editando.nome.trim(),
      });

      setEditando(null);

      toast.success("Categoria salva com sucesso!");
    } catch {
      toast.error("Não foi possível salvar. Verifique o armazenamento.");
    }
  }

  function excluir(categoria: Categoria) {
    if (quantidadeProdutos(categoria.slug) > 0) {
      toast.warning("Essa categoria possui produtos vinculados. Desative-a em vez de excluir.");

      return;
    }

    if (window.confirm(`Excluir a categoria "${categoria.nome}"?`)) {
      removerCategoria(categoria.id);

      if (editando?.id === categoria.id) {
        setEditando(null);
      }

      toast.success("Categoria removida!");
    }
  }

  return (
    <section className="space-y-6">
      {/* CABEÇALHO */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Categorias</h1>

          <p className="mt-2 text-sm text-gray-500">Organize e personalize as categorias do catálogo.</p>
        </div>

        <button type="button" onClick={novaCategoria} disabled={!!editando} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50">
          <Plus size={20} />
          Nova categoria
        </button>
      </div>

      {/* FORMULÁRIO */}
      {editando && (
        <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 md:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{categoriaExistente ? "Editar categoria" : "Nova categoria"}</h2>

            <button type="button" aria-label="Fechar formulário" onClick={() => setEditando(null)} className="rounded-full p-2 hover:bg-gray-100">
              <X size={22} />
            </button>
          </div>

          {/* NOME */}
          <label className="block space-y-2">
            <span className="text-sm font-medium">Nome da categoria</span>

            <input value={editando.nome} onChange={(e) => atualizarNome(e.target.value)} placeholder="Ex.: Eletrônicos" className={classeInput} />
          </label>

          {/* SLUG */}
          <label className="block space-y-2">
            <span className="text-sm font-medium">Endereço da categoria</span>

            <input value={`/categoria/${editando.slug}`} readOnly className={`${classeInput} text-gray-400`} />

            <p className="text-xs text-gray-500">Gerado automaticamente no cadastro.</p>
          </label>

          {/* TIPO VISUAL */}
          <div className="space-y-3">
            <p className="text-sm font-medium">Aparência da categoria</p>

            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  {
                    tipo: "icone",
                    nome: "Ícone",
                    icone: Shapes,
                  },
                  {
                    tipo: "imagem",
                    nome: "Imagem personalizada",
                    icone: Image,
                  },
                ] as const
              ).map((item) => {
                const Icone = item.icone;

                return (
                  <button
                    key={item.tipo}
                    type="button"
                    aria-pressed={editando.tipoVisual === item.tipo}
                    onClick={() =>
                      setEditando((anterior) =>
                        anterior
                          ? {
                              ...anterior,
                              tipoVisual: item.tipo,
                            }
                          : anterior,
                      )
                    }
                    className={`flex flex-col items-center justify-center gap-3 rounded-xl border p-5 text-sm ${editando.tipoVisual === item.tipo ? "border-primary bg-primary/5 text-primary" : "border-gray-200 text-gray-500 hover:border-primary"}`}
                  >
                    <Icone size={27} strokeWidth={1.5} />

                    {item.nome}
                  </button>
                );
              })}
            </div>
          </div>

          {/* SELETOR DE ÍCONE */}
          {editando.tipoVisual === "icone" && <SeletorIcone valor={editando.icone} onChange={(icone) => setEditando((anterior) => (anterior ? { ...anterior, icone } : anterior))} />}

          {/* UPLOAD PERSONALIZADO */}
          {editando.tipoVisual === "imagem" && (
            <div className="mx-auto w-full max-w-sm">
              <UploadImagem titulo="Imagem da categoria" valor={editando.imagem} tamanhoMaximo={10} largura={400} altura={400} limiteKB={80} onChange={(imagem) => setEditando((anterior) => (anterior ? { ...anterior, imagem } : anterior))} />
            </div>
          )}

          {/* PRÉ-VISUALIZAÇÃO */}
          <div className="space-y-5 rounded-2xl bg-gray-50 p-5">
            <h3 className="font-semibold">Pré-visualização</h3>

            <div className="grid grid-cols-2 gap-6">
              <div className="flex flex-col items-center gap-3">
                <ImagemCategoria categoria={editando} circular className="w-24 sm:w-32" />

                <span className="text-center text-sm font-medium">{editando.nome || "Categoria"}</span>

                <p className="text-xs text-gray-500">Página inicial</p>
              </div>

              <div className="flex flex-col items-center gap-3">
                <ImagemCategoria categoria={editando} className="w-24 sm:w-32" />

                <span className="text-center text-sm font-medium">{editando.nome || "Categoria"}</span>

                <p className="text-xs text-gray-500">Todas as categorias</p>
              </div>
            </div>
          </div>

          {/* STATUS */}
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={editando.ativo}
              onChange={(e) =>
                setEditando({
                  ...editando,
                  ativo: e.target.checked,
                })
              }
              className="h-4 w-4 accent-primary"
            />
            Categoria ativa
          </label>

          {/* AÇÕES */}
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setEditando(null)} className="rounded-xl border border-gray-200 px-5 py-3 text-sm">
              Cancelar
            </button>

            <button type="button" onClick={salvar} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover">
              <Save size={18} />
              Salvar categoria
            </button>
          </div>
        </div>
      )}

      {/* LISTA DE CATEGORIAS */}
      <div className="space-y-3">
        {lista.length > 1 && <p className="text-xs text-gray-500">Segure a alça e arraste para a nova posição. Você também pode usar as setas.</p>}
        {lista.map((categoria, index) => (
          <article key={categoria.id} {...ordenacao.item(categoria.id)} className={`rounded-2xl border border-gray-200 bg-white p-4 transition-shadow${ordenacao.destaque(categoria.id)}`}>
            <div className="flex items-center gap-4">
              <ImagemCategoria categoria={categoria} className="w-18" />

              <div className="min-w-0 flex-1">
                <h2 className="truncate font-semibold">{categoria.nome}</h2>

                <p className="mt-1 text-xs text-gray-500">{quantidadeProdutos(categoria.slug)} produto(s) vinculado(s)</p>

                <p className="mt-1 text-xs text-gray-400">{categoria.tipoVisual === "icone" ? "Ícone" : "Imagem personalizada"}</p>
              </div>

              <button type="button" disabled={!!editando} role="switch" aria-label={`Ativar ${categoria.nome}`} aria-checked={categoria.ativo} onClick={() => alternarStatus(categoria.id)} className={`rounded-full px-3 py-1 text-xs font-medium disabled:opacity-50 ${categoria.ativo ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                {categoria.ativo ? "Ativa" : "Inativa"}
              </button>
            </div>

            {/* CONTROLES */}
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
              <div className="flex items-center gap-1">
                <button type="button" tabIndex={-1} disabled={!!editando} aria-label="Arrastar para ordenar" title="Segure e arraste para ordenar" {...ordenacao.alca(categoria.id)} className="touch-none cursor-grab select-none rounded-lg p-2 text-gray-500 hover:bg-gray-100 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-30">
                  <GripVertical size={20} />
                </button>
                <span className="text-xs text-gray-500">Posição {index + 1}</span>
              </div>

              <div className="flex items-center gap-1">
                <button type="button" aria-label="Mover para cima" disabled={index === 0 || !!editando} onClick={() => moverCategoria(categoria.id, -1)} className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-30">
                  <ArrowUp size={18} />
                </button>

                <button type="button" aria-label="Mover para baixo" disabled={index === lista.length - 1 || !!editando} onClick={() => moverCategoria(categoria.id, 1)} className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-30">
                  <ArrowDown size={18} />
                </button>

                <button
                  type="button"
                  aria-label="Editar categoria"
                  disabled={!!editando}
                  onClick={() => {
                    setEditando({ ...categoria });

                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                  className="rounded-lg p-2 text-primary hover:bg-primary/10 disabled:opacity-30"
                >
                  <Pencil size={18} />
                </button>

                <button type="button" aria-label="Excluir categoria" disabled={!!editando} onClick={() => excluir(categoria)} className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-30">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </article>
        ))}

        {lista.length === 0 && (
          <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white py-16 text-center">
            <LayoutGrid size={48} strokeWidth={1} className="text-gray-300" />

            <h2 className="mt-4 font-semibold">Nenhuma categoria cadastrada</h2>

            <p className="mt-2 text-sm text-gray-500">Cadastre sua primeira categoria.</p>
          </div>
        )}
      </div>
    </section>
  );
}

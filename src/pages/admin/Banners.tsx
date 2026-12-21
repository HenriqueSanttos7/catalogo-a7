import { useState } from "react";
import { useOrdenacao } from "../../hooks/useOrdenacao";

import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Save, X, Image, ChevronDown, Link2, GripVertical } from "lucide-react";

import { toast } from "sonner";

import UploadImagem from "../../components/admin/UploadImagem";
import { useBannersStore } from "../../stores/bannersStore";
import type { Banner } from "../../types/Banner";

const classeInput = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary";

export default function Banners() {
  const banners = useBannersStore((state) => state.banners);

  const salvarBanner = useBannersStore((state) => state.salvarBanner);

  const removerBanner = useBannersStore((state) => state.removerBanner);

  const alternarStatus = useBannersStore((state) => state.alternarStatus);

  const moverBanner = useBannersStore((state) => state.moverBanner);
  const reordenarBanner = useBannersStore((state) => state.reordenarBanner);

  const [editando, setEditando] = useState<Banner | null>(null);
  const ordenacao = useOrdenacao(reordenarBanner, !!editando);

  const lista = [...banners].sort((a, b) => a.ordem - b.ordem);

  function novoBanner() {
    setEditando({
      id: Date.now(),
      titulo: "",
      subtitulo: "",
      imagemDesktop: "",
      imagemMobile: "",
      textoBotao: "",
      link: "/produtos",
      somenteImagem: false,
      bannerClicavel: false,
      ativo: true,
      ordem: Math.max(0, ...banners.map((b) => b.ordem)) + 1,
    });
  }

  function salvar() {
    if (!editando) return;

    if (!editando.somenteImagem && !editando.titulo.trim()) {
      toast.warning("Informe o título do banner.");
      return;
    }

    if (!editando.imagemDesktop) {
      toast.warning("Selecione a imagem desktop.");
      return;
    }

    const link = editando.link.trim();
    const precisaLink = editando.somenteImagem
      ? editando.bannerClicavel === true
      : Boolean(editando.textoBotao.trim());

    if (editando.somenteImagem && editando.bannerClicavel && !link) {
      toast.warning("Informe o link de destino do banner.");
      return;
    }

    if (
      precisaLink && link &&
      (!link.startsWith("/") ||
        link.startsWith("//") ||
        link.includes("\\") ||
        [...link].some((caractere) => {
          const codigo = caractere.charCodeAt(0);
          return codigo < 32 || codigo === 127;
        }))
    ) {
      toast.warning("Informe um link interno válido.");
      return;
    }
    try {
      salvarBanner({ ...editando, link });

      setEditando(null);

      toast.success("Banner salvo com sucesso!");
    } catch {
      toast.error("Não foi possível salvar. Verifique o armazenamento.");
    }
  }

  return (
    <section className="space-y-6">
      {/* CABEÇALHO */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Banners</h1>

          <p className="mt-2 text-sm text-gray-500">Gerencie o carrossel da página inicial.</p>
        </div>

        <button type="button" onClick={novoBanner} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover">
          <Plus size={20} />
          Novo banner
        </button>
      </div>

      {/* FORMULÁRIO */}
      {editando && (
        <div key={editando.id} className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 md:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Configurar banner</h2>

            <button type="button" aria-label="Fechar formulário" onClick={() => setEditando(null)} className="rounded-full p-2 hover:bg-gray-100">
              <X size={22} />
            </button>
          </div>

          {/* MODO DE EXIBIÇÃO */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold">Modo de exibição</legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {([
                { somenteImagem: false, nome: "Imagem com textos", descricao: "Título, subtítulo, botão e degradê." },
                { somenteImagem: true, nome: "Somente imagem", descricao: "Exibe a arte original, sem sobreposição." },
              ] as const).map((modo) => (
                <label
                  key={String(modo.somenteImagem)}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${Boolean(editando.somenteImagem) === modo.somenteImagem ? "border-primary bg-primary/5" : "border-gray-200 hover:bg-gray-50"}`}
                >
                  <input
                    type="radio"
                    name="modo-banner"
                    checked={Boolean(editando.somenteImagem) === modo.somenteImagem}
                    onChange={() => setEditando((anterior) => anterior ? { ...anterior, somenteImagem: modo.somenteImagem } : anterior)}
                    className="mt-0.5 h-4 w-4 accent-primary"
                  />
                  <span>
                    <span className="block text-sm font-semibold">{modo.nome}</span>
                    <span className="mt-1 block text-xs text-gray-500">{modo.descricao}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {editando.somenteImagem ? (
            <>
              <label className="block space-y-2">
                <span className="text-sm font-medium">Nome ou descrição da imagem (opcional)</span>
                <input
                  value={editando.titulo}
                  onChange={(e) => setEditando({ ...editando, titulo: e.target.value })}
                  placeholder="Ex.: Quarta do Tubo"
                  className={classeInput}
                />
                <span className="block text-xs text-gray-500">Usado na lista de banners e para acessibilidade. Não aparece sobre a imagem.</span>
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gray-200 p-4">
                <div className="flex items-center gap-3">
                  <Link2 size={20} className="shrink-0 text-primary" />
                  <div>
                    <span className="block text-sm font-medium">Tornar todo o banner clicável</span>
                    <span className="mt-1 block text-xs text-gray-500">Redireciona o cliente ao tocar ou clicar na imagem.</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={editando.bannerClicavel === true}
                  onChange={(e) => setEditando({ ...editando, bannerClicavel: e.target.checked })}
                  className="h-4 w-4 shrink-0 accent-primary"
                />
              </label>
            </>
          ) : (
            ([
              ["titulo", "Título"],
              ["subtitulo", "Subtítulo"],
              ["textoBotao", "Texto do botão"],
            ] as const).map(([chave, rotulo]) => (
              <label key={chave} className="block space-y-2">
                <span className="text-sm font-medium">{rotulo}</span>
                <input
                  value={editando[chave]}
                  onChange={(e) => {
                    const valor = e.target.value;
                    setEditando((anterior) => anterior ? { ...anterior, [chave]: valor } : anterior);
                  }}
                  className={classeInput}
                />
              </label>
            ))
          )}

          {(!editando.somenteImagem || editando.bannerClicavel) && (
            <label className="block space-y-2">
              <span className="text-sm font-medium">Link de destino</span>
              <input
                value={editando.link}
                onChange={(e) => setEditando({ ...editando, link: e.target.value })}
                placeholder="/produtos ou /categoria/..."
                className={classeInput}
              />
              <span className="block text-xs text-gray-500">Use um endereço interno do catálogo.</span>
            </label>
          )}

          {/* IMAGENS */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <UploadImagem titulo="Banner desktop" valor={editando.imagemDesktop} tamanhoMaximo={10} largura={1920} altura={800} limiteKB={250} onChange={(imagemDesktop) => setEditando((anterior) => (anterior ? { ...anterior, imagemDesktop } : anterior))} />

              <p className="text-xs text-gray-500">Dimensão recomendada: 1920 × 800 px</p>
            </div>

            <div className="space-y-2">
              <UploadImagem titulo="Banner mobile" valor={editando.imagemMobile} tamanhoMaximo={10} largura={1080} altura={1440} limiteKB={200} onChange={(imagemMobile) => setEditando((anterior) => (anterior ? { ...anterior, imagemMobile } : anterior))} />

              <p className="text-xs text-gray-500">Dimensão recomendada: 1080 × 1440 px</p>
            </div>
          </div>

          {/* PRÉ-VISUALIZAÇÃO FORA DA GRADE DE UPLOADS */}
          {editando.imagemDesktop && (
            <details className="group rounded-2xl border border-gray-200 bg-gray-50">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-4 sm:p-6 [&::-webkit-details-marker]:hidden">
                <div>
                  <h2 className="text-base font-semibold sm:text-lg">Pré-visualização do carrossel</h2>
                  <p className="mt-1 text-xs text-gray-500">Desktop e mobile</p>
                </div>
                <span className="flex shrink-0 items-center gap-2 rounded-lg px-2 py-1 text-sm font-medium text-primary">
                  <span className="group-open:hidden">Expandir</span>
                  <span className="hidden group-open:inline">Recolher</span>
                  <ChevronDown size={18} className="transition-transform group-open:rotate-180" />
                </span>
              </summary>
              <div className="space-y-4 px-4 pb-4 sm:px-6 sm:pb-6">
                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,280px)]">
                  {[
                    { nome: "Desktop", imagem: editando.imagemDesktop, mobile: false },
                    { nome: "Mobile", imagem: editando.imagemMobile || editando.imagemDesktop, mobile: true },
                  ].map((item) => (
                    <div key={item.nome} className="min-w-0 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
                        <span className="font-medium">{item.nome}</span>
                        <span>{item.mobile ? "3:4" : "12:5"}</span>
                      </div>
                      <div className={`mx-auto w-full rounded-xl border border-gray-300 bg-white p-1.5 shadow-sm ${item.mobile ? "max-w-[280px]" : "max-w-[900px]"}`}>
                        <div style={{ containerType: "inline-size" }} className={`relative isolate overflow-hidden rounded-lg bg-gray-900 ${item.mobile ? "aspect-3/4" : "aspect-12/5"}`}>
                          <img src={item.imagem} alt={editando.titulo || "Banner promocional"} className="absolute inset-0 h-full w-full object-cover" />
                          {!editando.somenteImagem && (
                            <>
                              <div className={`absolute inset-0 ${item.mobile ? "bg-linear-to-t from-black/80 via-black/20 to-transparent" : "bg-linear-to-r from-black/70 via-black/30 to-transparent"}`} />
                              <div className={`absolute inset-0 flex flex-col text-white ${item.mobile ? "justify-end" : "justify-center"}`} style={{ padding: item.mobile ? "6cqw" : "4cqw" }}>
                                {/* SUBTÍTULO */}
                                <p
                                  title={editando.subtitulo}
                                  className="line-clamp-3 break-words leading-snug text-white/90"
                                  style={{
                                    fontSize: item.mobile ? "4cqw" : "2cqw",
                                    marginBottom: "1.5cqw",
                                    maxWidth: item.mobile ? "100%" : "58%",
                                  }}
                                >
                                  {editando.subtitulo}
                                </p>

                                {/* TÍTULO */}
                                <h3
                                  title={editando.titulo}
                                  className="line-clamp-2 break-words font-bold leading-tight"
                                  style={{
                                    fontSize: item.mobile ? "7cqw" : "4cqw",
                                    maxWidth: item.mobile ? "100%" : "58%",
                                  }}
                                >
                                  {editando.titulo}
                                </h3>

                                {editando.textoBotao && editando.link && (
                                  <span className="w-fit max-w-full truncate rounded-lg bg-white font-medium text-primary" style={{ fontSize: item.mobile ? "3.8cqw" : "1.8cqw", marginTop: "3cqw", padding: item.mobile ? "2.8cqw 4.5cqw" : "1.3cqw 2.3cqw" }}>
                                    {editando.textoBotao} →
                                  </span>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                      {item.mobile && !editando.imagemMobile && <p className="text-xs text-gray-500">Usando a imagem desktop como alternativa.</p>}
                    </div>
                  ))}
                </div>
                {editando.somenteImagem && (
                  <p className="text-xs text-gray-500">
                    {editando.bannerClicavel ? "Toda a imagem será clicável no catálogo." : "O banner será exibido sem link."}
                  </p>
                )}
              </div>
            </details>
          )}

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
            Banner ativo
          </label>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditando(null)} className="rounded-xl border border-gray-200 px-5 py-3 text-sm">
              Cancelar
            </button>

            <button type="button" onClick={salvar} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover">
              <Save size={18} />
              Salvar banner
            </button>
          </div>
        </div>
      )}

      {/* LISTA DE BANNERS */}
      <div className="space-y-4">
        {lista.length > 1 && <p className="text-xs text-gray-500">Segure a alça e arraste para a nova posição. Você também pode usar as setas.</p>}
        {lista.map((banner, index) => (
          <article key={banner.id} {...ordenacao.item(banner.id)} className={`rounded-2xl border border-gray-200 bg-white p-4 transition-shadow${ordenacao.destaque(banner.id)}`}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <img src={banner.imagemDesktop} alt={banner.titulo || "Banner promocional"} className="aspect-12/5 w-full rounded-xl object-cover sm:w-56" />

              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">{banner.titulo.trim() || `Banner ${index + 1}`}</h2>

                <p className="mt-1 text-sm text-gray-500">
                  {banner.somenteImagem
                    ? banner.bannerClicavel ? "Somente imagem · Clicável" : "Somente imagem · Sem link"
                    : banner.subtitulo}
                </p>

                <button type="button" role="switch" aria-label={`Ativar banner ${banner.titulo || index + 1}`} aria-checked={banner.ativo} onClick={() => alternarStatus(banner.id)} className={`mt-3 rounded-full px-3 py-1 text-xs font-medium ${banner.ativo ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                  {banner.ativo ? "● Ativo" : "● Inativo"}
                </button>
              </div>
            </div>

            {/* CONTROLES */}
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
              <div className="flex items-center gap-1">
                <button type="button" tabIndex={-1} disabled={!!editando} aria-label="Arrastar para ordenar" title="Segure e arraste para ordenar" {...ordenacao.alca(banner.id)} className="touch-none cursor-grab select-none rounded-lg p-2 text-gray-500 hover:bg-gray-100 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-30">
                  <GripVertical size={20} />
                </button>
                <span className="text-xs text-gray-500">Posição {index + 1}</span>
              </div>

              <div className="flex items-center gap-1">
                <button type="button" aria-label="Mover para cima" disabled={index === 0 || !!editando} onClick={() => moverBanner(banner.id, -1)} className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-30">
                  <ArrowUp size={18} />
                </button>

                <button type="button" aria-label="Mover para baixo" disabled={index === lista.length - 1 || !!editando} onClick={() => moverBanner(banner.id, 1)} className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-30">
                  <ArrowDown size={18} />
                </button>

                <button
                  type="button"
                  aria-label="Editar banner"
                  onClick={() => {
                    setEditando({ ...banner });

                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                  className="rounded-lg p-2 text-primary hover:bg-primary/10"
                >
                  <Pencil size={18} />
                </button>

                <button
                  type="button"
                  aria-label="Excluir banner"
                  onClick={() => {
                    if (window.confirm("Excluir este banner?")) {
                      removerBanner(banner.id);

                      if (editando?.id === banner.id) {
                        setEditando(null);
                      }

                      toast.success("Banner removido!");
                    }
                  }}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </article>
        ))}

        {lista.length === 0 && (
          <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white py-16 text-center">
            <Image size={48} strokeWidth={1} className="text-gray-300" />

            <h2 className="mt-4 font-semibold">Nenhum banner cadastrado</h2>

            <p className="mt-2 text-sm text-gray-500">Cadastre seu primeiro banner.</p>
          </div>
        )}
      </div>
    </section>
  );
}

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { Produto } from "../../types/Produto";
import { direcaoSwipe, indiceValido, navegarImagem, obterImagensProduto } from "../../utils/galeriaProduto";
import ImagemProduto from "../ui/ImagemProduto";
import BotaoFavorito from "../ui/BotaoFavorito";
import "./GaleriaProduto.css";

interface GaleriaProdutoProps {
  produto: Produto;
  mostrarFavorito?: boolean;
}

const controle = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-gray-700 shadow-sm backdrop-blur-sm transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary";
const controleModal = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-white";

export default function GaleriaProduto({ produto, mostrarFavorito = true }: GaleriaProdutoProps) {
  const imagens = obterImagensProduto(produto);
  const total = imagens.length;
  const [indice, setIndice] = useState(0);
  const [aberto, setAberto] = useState(false);
  const atual = indiceValido(indice, total);
  const foto = imagens[atual];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fecharRef = useRef<HTMLButtonElement>(null);
  const aberturaRef = useRef<HTMLButtonElement | null>(null);
  const gesto = useRef<{ id: number; x: number; y: number } | null>(null);
  const ignorarCliqueAte = useRef(0);

  // O dialog nativo isola o foco e fornece suporte a Escape.
  // Bloqueia a rolagem de fundo enquanto estiver em tela cheia.
  useEffect(() => {
    if (!aberto) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = anterior; };
  }, [aberto]);

  function navegar(direcao: -1 | 1) {
    setIndice((anterior) => navegarImagem(anterior, total, direcao));
  }

  function teclado(evento: KeyboardEvent<HTMLElement>) {
    if (total < 2) return;
    if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
      evento.preventDefault();
      navegar(evento.key === "ArrowRight" ? 1 : -1);
    }
  }

  function iniciarGesto(evento: PointerEvent<HTMLElement>) {
    if (evento.pointerType !== "touch") return;
    // Pinça com dois dedos não deve causar troca de imagem.
    if (!evento.isPrimary) {
      gesto.current = null;
      return;
    }
    gesto.current = { id: evento.pointerId, x: evento.clientX, y: evento.clientY };
  }

  function finalizarGesto(evento: PointerEvent<HTMLElement>) {
    if (evento.pointerType !== "touch") return;
    const inicio = gesto.current;
    gesto.current = null;
    if (!inicio || inicio.id !== evento.pointerId) return;
    const direcao = direcaoSwipe(evento.clientX - inicio.x, evento.clientY - inicio.y);
    if (!direcao) return;
    // Um swipe não pode também acionar o clique de abertura do dialog.
    ignorarCliqueAte.current = Date.now() + 450;
    if (total > 1) navegar(direcao);
  }

  function moverZoom(evento: PointerEvent<HTMLButtonElement>) {
    if (evento.pointerType !== "mouse") return;
    const quadro = evento.currentTarget.getBoundingClientRect();
    if (!quadro.width || !quadro.height) return;
    const x = Math.max(0, Math.min(100, (evento.clientX - quadro.left) / quadro.width * 100));
    const y = Math.max(0, Math.min(100, (evento.clientY - quadro.top) / quadro.height * 100));
    evento.currentTarget.style.setProperty("--a7-zoom-x", `${x}%`);
    evento.currentTarget.style.setProperty("--a7-zoom-y", `${y}%`);
  }

  function abrirModal(evento: MouseEvent<HTMLButtonElement>) {
    if (!foto || (evento.currentTarget.classList.contains("a7-galeria-foto") && evento.detail !== 0 && Date.now() < ignorarCliqueAte.current)) return;
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    aberturaRef.current = evento.currentTarget;
    dialog.showModal();
    setAberto(true);
    fecharRef.current?.focus({ preventScroll: true });
  }

  function fecharModal() {
    dialogRef.current?.close();
  }

  return (
    <div role="group" className="min-w-0" aria-label="Galeria de imagens">
      <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white">
        {foto ? (
          <button
            type="button"
            aria-label={`Ampliar imagem ${atual + 1} de ${total}: ${produto.nome}`}
            aria-haspopup="dialog"
            onClick={abrirModal}
            onKeyDown={teclado}
            onPointerMove={moverZoom}
            onPointerDown={iniciarGesto}
            onPointerUp={finalizarGesto}
            onPointerCancel={() => { gesto.current = null; }}
            className="a7-galeria-foto a7-galeria-imagem block aspect-square w-full cursor-zoom-in overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          >
            <ImagemProduto
              src={foto}
              alt={`${produto.nome} — imagem ${atual + 1}`}
              draggable={false}
              className="pointer-events-none h-full w-full select-none object-contain p-5 md:p-8"
            />
          </button>
        ) : (
          <div className="a7-galeria-imagem aspect-square">
            <ImagemProduto src="" alt={produto.nome} className="h-full w-full object-contain p-8" />
          </div>
        )}

        {mostrarFavorito && (
          <BotaoFavorito produto={produto} tamanho={22} className="absolute right-3 top-3 z-10" />
        )}

        {total > 1 && (
          <>
            <button type="button" aria-label="Imagem anterior" onClick={() => navegar(-1)} className={`absolute left-2 top-1/2 z-10 -translate-y-1/2 sm:left-3 ${controle}`}>
              <ChevronLeft size={21} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Próxima imagem" onClick={() => navegar(1)} className={`absolute right-2 top-1/2 z-10 -translate-y-1/2 sm:right-3 ${controle}`}>
              <ChevronRight size={21} aria-hidden="true" />
            </button>
          </>
        )}

        {total > 0 && (
          <>
            <span role="status" aria-live="polite" className="absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1.5 text-xs font-medium tabular-nums text-white backdrop-blur-sm">
              {atual + 1} / {total}
            </span>
            <button type="button" aria-label="Ver imagens em tela cheia" aria-haspopup="dialog" onClick={abrirModal} className={`absolute bottom-3 right-3 z-10 ${controle}`}>
              <Maximize2 size={18} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <Miniaturas imagens={imagens} atual={atual} aoSelecionar={setIndice} />
      )}

      <dialog
        ref={dialogRef}
        aria-label={`Galeria de fotos: ${produto.nome}`}
        onClose={() => {
          setAberto(false);
          aberturaRef.current?.focus({ preventScroll: true });
        }}
        onKeyDown={teclado}
        className="a7-galeria-dialog"
      >
        <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)_auto]">
          <div className="a7-galeria-topo-modal flex min-w-0 items-center gap-3 pb-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold sm:text-base">{produto.nome}</p>
              <p role="status" aria-live="polite" className="mt-0.5 text-xs text-white/70">
                {total ? `Imagem ${atual + 1} de ${total}` : "Sem foto disponível"}
              </p>
            </div>
            <button ref={fecharRef} type="button" aria-label="Fechar galeria" onClick={fecharModal} className={controleModal}>
              <X size={23} aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex min-h-0 min-w-0 items-center justify-center overflow-hidden px-2 sm:px-14">
            <div
              onPointerDown={iniciarGesto}
              onPointerUp={finalizarGesto}
              onPointerCancel={() => { gesto.current = null; }}
              className="a7-galeria-modal-foto flex h-full w-full min-w-0 max-w-5xl items-center justify-center overflow-hidden rounded-xl"
            >
              {aberto && (
                <ImagemProduto
                  src={foto}
                  alt={`${produto.nome} — imagem ${atual + 1} de ${total}`}
                  draggable={false}
                  className="h-full w-full select-none object-contain"
                />
              )}
            </div>
            {total > 1 && <>
              <button type="button" aria-label="Imagem anterior" onClick={() => navegar(-1)} className={`absolute left-2 top-1/2 -translate-y-1/2 sm:left-4 ${controleModal}`}>
                <ChevronLeft size={24} aria-hidden="true" />
              </button>
              <button type="button" aria-label="Próxima imagem" onClick={() => navegar(1)} className={`absolute right-2 top-1/2 -translate-y-1/2 sm:right-4 ${controleModal}`}>
                <ChevronRight size={24} aria-hidden="true" />
              </button>
            </>}
          </div>

          <div className="a7-galeria-rodape-modal pt-3">
            {aberto && total > 1 && (
              <div className="mx-auto max-w-3xl">
                <Miniaturas imagens={imagens} atual={atual} aoSelecionar={setIndice} modal />
              </div>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}

interface MiniaturasProps {
  imagens: string[];
  atual: number;
  aoSelecionar: (indice: number) => void;
  modal?: boolean;
}

function Miniaturas({ imagens, atual, aoSelecionar, modal = false }: MiniaturasProps) {
  const listaRef = useRef<HTMLDivElement>(null);

  // A miniatura ativa continua visível, sem rolar a página inteira.
  useEffect(() => {
    const lista = listaRef.current;
    const selecionada = lista?.querySelector<HTMLButtonElement>('[aria-current="true"]');
    if (!lista || !selecionada) return;
    const area = lista.getBoundingClientRect();
    const item = selecionada.getBoundingClientRect();
    if (item.right > area.right) lista.scrollLeft += item.right - area.right + 4;
    else if (item.left < area.left) lista.scrollLeft -= area.left - item.left + 4;
  }, [atual]);

  return (
    <div ref={listaRef} role="group" aria-label="Miniaturas das imagens" className={`flex gap-2 overflow-x-auto p-1 ${modal ? "" : "mt-3"}`}>
      {imagens.map((imagem, index) => (
        <button
          key={imagem}
          type="button"
          aria-current={atual === index ? "true" : undefined}
          aria-label={`Selecionar imagem ${index + 1} de ${imagens.length}`}
          onClick={() => aoSelecionar(index)}
          className={`a7-galeria-miniatura shrink-0 overflow-hidden rounded-xl border-2 p-1.5 transition-colors focus-visible:outline-2 ${modal ? "h-14 w-14 sm:h-16 sm:w-16 focus-visible:outline-white" : "h-16 w-16 sm:h-20 sm:w-20 focus-visible:outline-primary"} ${atual === index ? (modal ? "border-white ring-1 ring-white" : "border-primary") : (modal ? "border-white/20" : "border-gray-200")}`}
        >
          <ImagemProduto src={imagem} alt="" loading="lazy" draggable={false} className="h-full w-full object-contain" />
        </button>
      ))}
    </div>
  );
}

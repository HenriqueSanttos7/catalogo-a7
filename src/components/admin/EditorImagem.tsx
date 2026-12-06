import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { createPortal } from "react-dom";
import { X, Check, ZoomIn, ZoomOut, RotateCcw, Crop, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { processarImagem } from "../../utils/processarImagem";

interface EditorImagemProps {
  imagem: string;
  largura: number;
  altura: number;
  limiteKB?: number;
  onSalvar: (imagem: string) => void;
  onCancelar: () => void;
}

type Modo = "encaixar" | "preencher";
type Posicao = { x: number; y: number };
const centro = { x: 0, y: 0 };
const limitar = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export default function EditorImagem({ imagem, largura, altura, limiteKB = 250, onSalvar, onCancelar }: EditorImagemProps) {
  const [modo, setModo] = useState<Modo>(altura > largura ? "encaixar" : "preencher");
  const [zoom, setZoom] = useState(1);
  const [posicao, setPosicao] = useState<Posicao>(centro);
  const [fundo, setFundo] = useState("#08152b");
  const [fundoDesfocado, setFundoDesfocado] = useState(true);
  const [dimensoes, setDimensoes] = useState<{ w: number; h: number } | null>(null);
  const [erro, setErro] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const quadroRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const arraste = useRef<{ id: number; x: number; y: number; inicio: Posicao; w: number; h: number } | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = anterior;
    };
  }, []);

  const proporcao = largura / altura;
  const escalaFit = dimensoes ? Math.min(largura / dimensoes.w, altura / dimensoes.h) : 1;
  const escalaCover = dimensoes ? Math.max(largura / dimensoes.w, altura / dimensoes.h) : 1;
  const escala = (modo === "encaixar" ? escalaFit : escalaCover) * zoom;
  const w = dimensoes ? dimensoes.w * escala / largura : 1;
  const h = dimensoes ? dimensoes.h * escala / altura : 1;

  // Coordenadas relativas ao quadro: a exportação não depende do tamanho da tela.
  function restringir(p: Posicao, rw = w, rh = h): Posicao {
    const lx = modo === "preencher" && rw >= 1 ? (rw - 1) / 2 : (rw + 1) / 2 - Math.min(rw, 0.15);
    const ly = modo === "preencher" && rh >= 1 ? (rh - 1) / 2 : (rh + 1) / 2 - Math.min(rh, 0.15);
    return { x: limitar(p.x, -lx, lx), y: limitar(p.y, -ly, ly) };
  }

  function mudarZoom(valor: number) {
    const novo = limitar(valor, 0.25, 4);
    setPosicao(p => restringir(p, w * novo / zoom, h * novo / zoom));
    setZoom(novo);
  }

  function restaurar(novoModo: Modo = modo) {
    setModo(novoModo);
    setZoom(1);
    setPosicao(centro);
  }

  function iniciarArraste(event: PointerEvent<HTMLDivElement>) {
    if (!dimensoes || salvando || event.button !== 0 || arraste.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    arraste.current = { id: event.pointerId, x: event.clientX, y: event.clientY, inicio: posicao, w: rect.width, h: rect.height };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function mover(event: PointerEvent<HTMLDivElement>) {
    const a = arraste.current;
    if (!a || a.id !== event.pointerId) return;
    setPosicao(restringir({ x: a.inicio.x + (event.clientX - a.x) / a.w, y: a.inicio.y + (event.clientY - a.y) / a.h }));
  }

  function finalizar(event: PointerEvent<HTMLDivElement>) {
    if (arraste.current?.id === event.pointerId) arraste.current = null;
  }

  async function salvar() {
    const imagemOriginal = imgRef.current;
    if (!imagemOriginal || !dimensoes || salvando || erro) return;
    setSalvando(true);
    let url: string | undefined;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = largura;
      canvas.height = altura;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas indisponível");
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = fundo;
      ctx.fillRect(0, 0, largura, altura);
      if (fundoDesfocado) {
        const escalaFundo = escalaCover * 1.15;
        const fw = dimensoes.w * escalaFundo;
        const fh = dimensoes.h * escalaFundo;
        ctx.save();
        ctx.filter = `blur(${largura * 0.035}px)`;
        ctx.drawImage(imagemOriginal, (largura - fw) / 2, (altura - fh) / 2, fw, fh);
        ctx.restore();
        ctx.fillStyle = "rgba(0,0,0,0.25)";
        ctx.fillRect(0, 0, largura, altura);
      }
      ctx.drawImage(imagemOriginal, (0.5 + posicao.x - w / 2) * largura, (0.5 + posicao.y - h / 2) * altura, w * largura, h * altura);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error("Falha ao gerar imagem")), "image/png"));
      url = URL.createObjectURL(blob);
      const resultado = await processarImagem(url, null, largura, altura, limiteKB);
      onSalvar(resultado);
      toast.success("Imagem ajustada e otimizada!");
    } catch {
      toast.error("Não foi possível processar a imagem.");
    } finally {
      if (url) URL.revokeObjectURL(url);
      setSalvando(false);
    }
  }

  return createPortal(
    <dialog ref={dialogRef} aria-label="Ajustar imagem" onCancel={event => { event.preventDefault(); if (!salvando) onCancelar(); }} className="fixed inset-0 m-auto max-h-[94dvh] w-[calc(100%-24px)] max-w-4xl overflow-y-auto rounded-2xl border-0 bg-white p-0 text-foreground shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <Crop size={24} className="text-primary" />
          <div><h2 className="text-lg font-semibold">Ajustar imagem</h2><p className="text-xs text-gray-500">{largura} × {altura} px · WEBP</p></div>
        </div>
        <button type="button" disabled={salvando} aria-label="Fechar editor" onClick={onCancelar} className="rounded-full p-2 hover:bg-gray-100"><X size={22} /></button>
      </header>
      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500">Arraste a imagem dentro da moldura para posicioná-la.</p>
          <div className="inline-flex rounded-xl bg-gray-100 p-1">
            {(["encaixar", "preencher"] as const).map(item => <button key={item} type="button" disabled={salvando} aria-pressed={modo === item} onClick={() => restaurar(item)} className={`rounded-lg px-4 py-2 text-sm font-medium ${modo === item ? "bg-white text-primary shadow-sm" : "text-gray-500"}`}>{item === "encaixar" ? "Encaixar" : "Preencher"}</button>)}
          </div>
        </div>
        <div className="flex justify-center rounded-xl bg-gray-100 p-3 sm:p-4">
          <div ref={quadroRef} tabIndex={0} aria-label="Área de enquadramento. Use as setas para mover a imagem." onKeyDown={e => {
            const direcoes: Record<string, Posicao> = { ArrowLeft: { x: -0.025, y: 0 }, ArrowRight: { x: 0.025, y: 0 }, ArrowUp: { x: 0, y: -0.025 }, ArrowDown: { x: 0, y: 0.025 } };
            const d = direcoes[e.key];
            if (d && !salvando) { e.preventDefault(); setPosicao(p => restringir({ x: p.x + d.x, y: p.y + d.y })); }
          }} onPointerDown={iniciarArraste} onPointerMove={mover} onPointerUp={finalizar} onPointerCancel={finalizar} onLostPointerCapture={finalizar} style={{ aspectRatio: `${largura}/${altura}`, width: `min(100%, ${46 * proporcao}dvh, ${altura > largura ? 340 : 780}px)`, backgroundColor: fundo }} className="relative touch-none cursor-grab select-none overflow-hidden rounded-lg shadow-md outline-none ring-primary focus-visible:ring-2 active:cursor-grabbing">
            {fundoDesfocado && <><img src={imagem} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full scale-[1.15] object-cover" style={{ filter: "blur(12px)" }} /><div className="pointer-events-none absolute inset-0 bg-black/25" /></>}
            <img ref={imgRef} src={imagem} alt="Imagem em edição" draggable={false} onLoad={e => { setDimensoes({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight }); setErro(false); }} onError={() => setErro(true)} style={{ width: `${w * 100}%`, height: `${h * 100}%`, left: `${(0.5 + posicao.x) * 100}%`, top: `${(0.5 + posicao.y) * 100}%`, visibility: dimensoes ? "visible" : "hidden" }} className="pointer-events-none absolute max-w-none -translate-x-1/2 -translate-y-1/2" />
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">{Array.from({length: 9}, (_, i) => <div key={i} className="border border-white/15" />)}</div>
          </div>
        </div>
        {erro && <p role="alert" className="text-sm text-red-600">Não foi possível abrir a imagem. Selecione outro arquivo.</p>}
        <div className="space-y-2">
          <div className="flex justify-between text-sm"><span className="font-medium">Zoom</span><span className="tabular-nums text-gray-500">{Math.round(zoom * 100)}%</span></div>
          <div className="flex items-center gap-3">
            <button type="button" disabled={salvando || zoom <= 0.25} aria-label="Diminuir zoom" onClick={() => mudarZoom(zoom - 0.1)} className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-40"><ZoomOut size={21} /></button>
            <input type="range" aria-label="Zoom" min={0.25} max={4} step={0.01} value={zoom} disabled={salvando} onChange={e => mudarZoom(Number(e.target.value))} className="w-full cursor-pointer accent-primary" />
            <button type="button" disabled={salvando || zoom >= 4} aria-label="Aumentar zoom" onClick={() => mudarZoom(zoom + 0.1)} className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-40"><ZoomIn size={21} /></button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={fundoDesfocado} disabled={salvando} onChange={e => setFundoDesfocado(e.target.checked)} className="accent-primary" /> Fundo desfocado</label>
          {!fundoDesfocado && <label className="flex items-center gap-2">Cor do fundo <input type="color" value={fundo} disabled={salvando} onChange={e => setFundo(e.target.value)} className="h-8 w-10 cursor-pointer" /></label>}
          <button type="button" disabled={salvando} onClick={() => restaurar()} className="ml-auto flex items-center gap-2 text-gray-500 hover:text-primary"><RotateCcw size={17} /> Restaurar enquadramento</button>
        </div>
      </div>
      <footer className="sticky bottom-0 flex flex-wrap justify-end gap-3 border-t border-gray-100 bg-white p-4 sm:p-5">
        <button type="button" disabled={salvando} onClick={onCancelar} className="rounded-xl border border-gray-200 px-5 py-3 text-sm">Cancelar</button>
        <button type="button" disabled={salvando || !dimensoes || erro} onClick={() => void salvar()} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50">{salvando ? <LoaderCircle size={19} className="animate-spin" /> : <Check size={19} />}{salvando ? "Otimizando..." : "Aplicar imagem"}</button>
      </footer>
    </dialog>, document.body
  );
}

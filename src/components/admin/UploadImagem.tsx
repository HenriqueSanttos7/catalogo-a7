import { useRef, useState } from "react";

import { ImagePlus, Upload, Trash2, Crop, LoaderCircle } from "lucide-react";

import { toast } from "sonner";

import EditorImagem from "./EditorImagem";
import { processarImagem } from "../../utils/processarImagem";

interface UploadImagemProps {
  titulo: string;
  valor: string;
  onChange: (valor: string) => void;
  tamanhoMaximo?: number;
  largura?: number;
  altura?: number;
  limiteKB?: number;
}

export default function UploadImagem({ titulo, valor, onChange, tamanhoMaximo = 10, largura, altura, limiteKB = 250 }: UploadImagemProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [arrastando, setArrastando] = useState(false);

  const [processando, setProcessando] = useState(false);

  const [imagemTemporaria, setImagemTemporaria] = useState<string | null>(null);

  const possuiRecorte = Boolean(largura && altura);
  const originalRef = useRef<{ fonte: string; resultado: string } | null>(null);
  const pendenteRef = useRef<string | null>(null);

  async function carregarImagem(arquivo?: File) {
    if (!arquivo || processando || imagemTemporaria) return;

    const formatosPermitidos = ["image/png", "image/jpeg", "image/webp"];

    if (!formatosPermitidos.includes(arquivo.type)) {
      toast.warning("Selecione uma imagem PNG, JPG ou WEBP.");

      return;
    }

    if (arquivo.size > tamanhoMaximo * 1024 * 1024) {
      toast.warning(`A imagem deve ter até ${tamanhoMaximo} MB.`);

      return;
    }

    const url = URL.createObjectURL(arquivo);

    // A original fica apenas na memória enquanto o formulário estiver aberto.
    if (possuiRecorte) {
      setProcessando(true);
      try {
        const fonte = await new Promise<string>((resolve, reject) => {
          const leitor = new FileReader();
          leitor.onload = () => typeof leitor.result === "string" ? resolve(leitor.result) : reject(new Error("Imagem inválida"));
          leitor.onerror = reject;
          leitor.readAsDataURL(arquivo);
        });
        pendenteRef.current = fonte;
        setImagemTemporaria(fonte);
      } catch {
        toast.error("Não foi possível carregar a imagem.");
      } finally {
        URL.revokeObjectURL(url);
        setProcessando(false);
      }
      return;
    }

    // COMPRIMIR SEM RECORTAR
    try {
      setProcessando(true);

      const imagem = new Image();

      await new Promise<void>((resolve, reject) => {
        imagem.onload = () => resolve();

        imagem.onerror = reject;

        imagem.src = url;
      });

      const escala = Math.min(1, 1200 / Math.max(imagem.naturalWidth, imagem.naturalHeight));

      const resultado = await processarImagem(url, null, Math.max(1, Math.round(imagem.naturalWidth * escala)), Math.max(1, Math.round(imagem.naturalHeight * escala)), limiteKB);

      onChange(resultado);

      toast.success("Imagem otimizada!");
    } catch {
      toast.error("Não foi possível processar a imagem.");
    } finally {
      URL.revokeObjectURL(url);

      setProcessando(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{titulo}</p>

      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp"
        className="hidden"
        disabled={processando}
        onChange={(event) => {
          void carregarImagem(event.target.files?.[0]);

          event.target.value = "";
        }}
      />

      <div
        onDragOver={(event) => {
          event.preventDefault();

          setArrastando(true);
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={(event) => {
          event.preventDefault();

          setArrastando(false);

          void carregarImagem(event.dataTransfer.files[0]);
        }}
        className={`rounded-2xl border-2 border-dashed p-4 transition-colors ${arrastando ? "border-primary bg-primary/5" : "border-gray-200 bg-gray-50"}`}
      >
        {processando ? (
          <div className="flex flex-col items-center gap-3 py-10">
            <LoaderCircle size={30} className="animate-spin text-primary" />

            <p className="text-sm text-gray-500">Otimizando imagem...</p>
          </div>
        ) : valor ? (
          <div className="space-y-4">
            {/* PRÉ-VISUALIZAÇÃO */}
            <div
              style={{
                aspectRatio: possuiRecorte ? `${largura} / ${altura}` : undefined,
                maxWidth: possuiRecorte && largura && altura ? `${Math.min(480, 170 * largura / altura)}px` : undefined,
              }}
              className={`overflow-hidden rounded-xl ${possuiRecorte ? "mx-auto w-full bg-gray-900" : "flex justify-center bg-white p-4"}`}
            >
              <img src={valor} alt={titulo} className={possuiRecorte ? "h-full w-full object-cover" : "h-28 max-w-full object-contain"} />
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => inputRef.current?.click()} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm hover:text-primary">
                <Upload size={16} />
                Substituir
              </button>

              {possuiRecorte && (
                <button type="button" onClick={() => {
                  const fonte = originalRef.current?.resultado === valor ? originalRef.current.fonte : valor;
                  pendenteRef.current = fonte;
                  setImagemTemporaria(fonte);
                }} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm hover:text-primary">
                  <Crop size={16} />
                  Ajustar
                </button>
              )}

              <button type="button" onClick={() => { originalRef.current = null; onChange(""); }} className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm text-red-500 hover:bg-red-50">
                <Trash2 size={16} />
                Remover
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => inputRef.current?.click()} className="flex w-full flex-col items-center gap-3 py-8">
            <div className="rounded-full bg-primary/10 p-4 text-primary">
              <ImagePlus size={28} strokeWidth={1.5} />
            </div>

            <span className="text-sm font-medium text-primary">Clique para selecionar</span>

            <span className="text-xs text-gray-500">ou arraste uma imagem até aqui</span>
          </button>
        )}
      </div>

      <div className="space-y-1 text-xs text-gray-400">
        <p>PNG, JPG ou WEBP. Até {tamanhoMaximo} MB.</p>

        <p>Conversão automática para WEBP. Limite final: {limiteKB} KB.</p>

        {possuiRecorte && (
          <p>
            Dimensão de referência: {largura} × {altura}.
          </p>
        )}
      </div>

      {/* EDITOR DE IMAGENS */}
      {imagemTemporaria && largura && altura && (
        <EditorImagem
          imagem={imagemTemporaria}
          largura={largura}
          altura={altura}
          limiteKB={limiteKB}
          onCancelar={() => { pendenteRef.current = null; setImagemTemporaria(null); }}
          onSalvar={(imagem) => {
            if (pendenteRef.current) originalRef.current = { fonte: pendenteRef.current, resultado: imagem };
            pendenteRef.current = null;
            onChange(imagem);

            setImagemTemporaria(null);
          }}
        />
      )}
    </div>
  );
}

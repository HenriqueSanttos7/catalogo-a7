import { useRef, useState } from "react";
import { ImagePlus, Upload, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface UploadImagemProps {
  titulo: string;
  valor: string;
  onChange: (valor: string) => void;
  tamanhoMaximo?: number;
}

export default function UploadImagem({ titulo, valor, onChange, tamanhoMaximo = 1 }: UploadImagemProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [arrastando, setArrastando] = useState(false);

  function carregarImagem(arquivo?: File) {
    if (!arquivo) return;

    const formatosPermitidos = ["image/png", "image/jpeg", "image/webp", "image/x-icon", "image/vnd.microsoft.icon"];

    if (!formatosPermitidos.includes(arquivo.type)) {
      toast.warning("Formato de imagem não permitido.");
      return;
    }

    if (arquivo.size > tamanhoMaximo * 1024 * 1024) {
      toast.warning(`A imagem deve ter até ${tamanhoMaximo} MB.`);
      return;
    }

    const leitor = new FileReader();

    leitor.onload = () => {
      if (typeof leitor.result === "string") {
        onChange(leitor.result);
        toast.success("Imagem selecionada!");
      }
    };

    leitor.onerror = () => {
      toast.error("Não foi possível carregar a imagem.");
    };

    leitor.readAsDataURL(arquivo);
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{titulo}</p>

      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,.ico"
        className="hidden"
        onChange={(event) => {
          carregarImagem(event.target.files?.[0]);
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
          carregarImagem(event.dataTransfer.files[0]);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 transition-colors ${arrastando ? "border-primary bg-primary/5" : "border-gray-200 bg-gray-50"}`}
      >
        {valor ? (
          <div className="flex flex-col items-center gap-4">
            <img src={valor} alt={titulo} className="h-28 max-w-full object-contain" />

            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => inputRef.current?.click()} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm hover:text-primary">
                <Upload size={16} />
                Substituir
              </button>

              <button type="button" onClick={() => onChange("")} className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm text-red-500 hover:bg-red-50">
                <Trash2 size={16} />
                Remover
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => inputRef.current?.click()} className="flex w-full flex-col items-center gap-3 py-5">
            <div className="rounded-full bg-primary/10 p-4 text-primary">
              <ImagePlus size={28} strokeWidth={1.5} />
            </div>

            <span className="text-sm font-medium text-primary">Clique para selecionar</span>

            <span className="text-xs text-gray-500">ou arraste uma imagem até aqui</span>
          </button>
        )}
      </div>

      <p className="text-xs text-gray-400">PNG, JPG, WEBP ou ICO. Até {tamanhoMaximo} MB.</p>
    </div>
  );
}

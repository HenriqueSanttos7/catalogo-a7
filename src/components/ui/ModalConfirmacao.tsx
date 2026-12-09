import { useEffect, useRef } from "react";
import { Trash2, X } from "lucide-react";

interface ModalConfirmacaoProps {
  aberto: boolean;
  titulo: string;
  descricao: string;
  textoConfirmar?: string;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export default function ModalConfirmacao({
  aberto,
  titulo,
  descricao,
  textoConfirmar = "Confirmar",
  onConfirmar,
  onCancelar,
}: ModalConfirmacaoProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (aberto && !dialog.open) {
      dialog.showModal();
    } else if (!aberto && dialog.open) {
      dialog.close();
    }
  }, [aberto]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="titulo-confirmacao"
      aria-describedby="descricao-confirmacao"
      onCancel={(e) => {
        e.preventDefault();
        onCancelar();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancelar();
        }
      }}
      className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-sm overflow-visible rounded-2xl border-none bg-transparent p-0 backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <div className="modal-confirmacao relative rounded-2xl bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onCancelar}
          aria-label="Fechar"
          className="absolute right-4 top-4 rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
            <Trash2
              size={30}
              strokeWidth={1.7}
            />
          </div>

          <h2
            id="titulo-confirmacao"
            className="text-xl font-semibold text-gray-900"
          >
            {titulo}
          </h2>

          <p
            id="descricao-confirmacao"
            className="mt-3 text-sm leading-relaxed text-gray-500"
          >
            {descricao}
          </p>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3">
          <button
            type="button"
            autoFocus
            onClick={onCancelar}
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={() => {
              onCancelar();
              onConfirmar();
            }}
            className="rounded-xl bg-red-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-red-700"
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </dialog>
  );
}

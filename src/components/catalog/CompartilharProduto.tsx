import { useEffect, useId, useRef, useState } from "react";
import { Copy, Share2, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { toast } from "sonner";
import type { Produto } from "../../types/Produto";
import { useEmpresaStore } from "../../stores/empresaStore";
import { urlProdutoCompartilhamento } from "../../utils/seoCatalogo";

export default function CompartilharProduto({ produto }: { produto: Produto }) {
  const [aberto, setAberto] = useState(false);
  const [copiaManual, setCopiaManual] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const linkRef = useRef<HTMLInputElement>(null);
  const painelId = useId();

  // Compartilha apenas a rota pública, sem filtros, parâmetros de sessão ou hash.
  const empresa = useEmpresaStore((state) => state.configuracoes);
  const url = urlProdutoCompartilhamento(
    produto,
    empresa,
    window.location.origin
  );
  const endereco = new URL(window.location.href);
  endereco.search = "";
  endereco.hash = "";
  const mensagem = `Confira este produto: ${produto.nome}\n${url}`;
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(mensagem)}`;
  const compartilharNativo = typeof navigator.share === "function";

  useEffect(() => {
    if (!aberto) return;
    function fora(evento: PointerEvent) {
      if (
        evento.target instanceof Node &&
        !ref.current?.contains(evento.target)
      ) {
        setAberto(false);
        setCopiaManual(false);
      }
    }
    function teclado(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        setAberto(false);
        setCopiaManual(false);
        botaoRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", teclado);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", teclado);
    };
  }, [aberto]);

  useEffect(() => {
    if (copiaManual) {
      linkRef.current?.focus();
      linkRef.current?.select();
    }
  }, [copiaManual]);

  function fechar() {
    setAberto(false);
    setCopiaManual(false);
    botaoRef.current?.focus();
  }

  async function copiar() {
    // MÉTODO PRINCIPAL
    try {
      await navigator.clipboard.writeText(url);

      toast.success("Link do produto copiado!");
      fechar();
      return;
    } catch {
      // Alternativa para navegadores que não disponibilizam a Clipboard API.
    }

    // MÉTODO ALTERNATIVO
    const campo = document.createElement("textarea");

    campo.value = url;
    campo.setAttribute("readonly", "");
    campo.style.position = "fixed";
    campo.style.opacity = "0";
    campo.style.fontSize = "16px";

    document.body.appendChild(campo);

    let copiado: boolean;

    try {
      campo.focus();
      campo.select();
      campo.setSelectionRange(0, campo.value.length);

      copiado = document.execCommand("copy");
    } catch {
      copiado = false;
    } finally {
      campo.remove();
    }

    if (copiado) {
      toast.success("Link do produto copiado!");
      fechar();
    } else {
      setCopiaManual(true);
    }
  }

  async function compartilhar() {
    try {
      await navigator.share({
        title: produto.nome,
        text: `Confira este produto: ${produto.nome}`,
        url,
      });
      fechar();
    } catch (erro) {
      if (erro instanceof DOMException && erro.name === "AbortError") return;
      toast.error(
        "Não foi possível compartilhar. Use o WhatsApp ou copie o link."
      );
    }
  }

  const classeOpcao =
    "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition-colors hover:bg-gray-50 hover:text-primary";

  return (
    <div
      ref={ref}
      className="relative inline-block"
    >
      <button
        ref={botaoRef}
        type="button"
        onClick={() => {
          setAberto((valor) => !valor);
          setCopiaManual(false);
        }}
        aria-expanded={aberto}
        aria-controls={aberto ? painelId : undefined}
        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-primary/10"
      >
        <Share2
          size={19}
          strokeWidth={1.8}
          aria-hidden="true"
        />{" "}
        Compartilhar
      </button>

      {aberto && (
        <div
          id={painelId}
          className="absolute left-0 top-full z-20 mt-2 w-64 max-w-[calc(100vw-3rem)] rounded-2xl border border-gray-200 bg-white p-2 shadow-xl"
        >
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <p className="text-sm font-semibold">Compartilhar produto</p>
            <button
              type="button"
              aria-label="Fechar compartilhamento"
              onClick={fechar}
              className="rounded-md p-1 text-gray-500 hover:text-primary"
            >
              <X size={17} />
            </button>
          </div>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className={classeOpcao}
            onClick={fechar}
          >
            <FaWhatsapp
              size={21}
              className="shrink-0 text-green-600"
              aria-hidden="true"
            />{" "}
            Enviar pelo WhatsApp
          </a>
          <button
            type="button"
            onClick={() => void copiar()}
            className={classeOpcao}
          >
            <Copy
              size={19}
              className="shrink-0 text-primary"
              aria-hidden="true"
            />{" "}
            Copiar link
          </button>
          {compartilharNativo && (
            <button
              type="button"
              onClick={() => void compartilhar()}
              className={`${classeOpcao} md:hidden`}
            >
              <Share2
                size={19}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />{" "}
              Mais opções
            </button>
          )}
          {copiaManual && (
            <div className="space-y-2 border-t border-gray-100 p-3">
              <label
                htmlFor={`${painelId}-link`}
                className="block text-xs text-gray-500"
              >
                Copie o endereço selecionado abaixo.
              </label>
              <input
                ref={linkRef}
                id={`${painelId}-link`}
                readOnly
                value={url}
                onClick={(evento) => evento.currentTarget.select()}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 p-2 text-xs outline-none focus:border-primary"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

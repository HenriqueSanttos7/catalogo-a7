import { Moon, Sun } from "lucide-react";
import { useTemaStore } from "../../stores/temaStore";

interface BotaoTemaProps {
  className?: string;
  comTexto?: boolean;
}

export default function BotaoTema({ className = "", comTexto = false }: BotaoTemaProps) {
  const modo = useTemaStore((state) => state.modo);
  const alternar = useTemaStore((state) => state.alternarModo);
  const escuro = modo === "dark";
  const rotulo = escuro ? "Ativar modo claro" : "Ativar modo escuro";
  const Icone = escuro ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label="Modo escuro"
      aria-pressed={escuro}
      title={rotulo}
      className={`a7-botao-tema inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-gray-200 bg-white/80 text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${comTexto ? "px-4 py-3 text-sm font-medium" : "h-10 w-10"} ${className}`}
    >
      <Icone size={20} strokeWidth={1.8} aria-hidden="true" />
      {comTexto && <span>{escuro ? "Modo claro" : "Modo escuro"}</span>}
    </button>
  );
}

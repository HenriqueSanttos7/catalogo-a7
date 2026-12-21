import { create } from "zustand";

export type ModoTema = "light" | "dark";
const CHAVE = "catalogo-a7-modo-tema";

export function normalizarModoTema(valor: unknown): ModoTema {
  return valor === "dark" ? "dark" : "light";
}

function lerPreferencia(): ModoTema {
  try {
    return normalizarModoTema(localStorage.getItem(CHAVE));
  } catch {
    return "light";
  }
}

function aplicarPreferencia(modo: ModoTema) {
  if (typeof document !== "undefined") document.documentElement.dataset.tema = modo;
}

const modoInicial = lerPreferencia();
// Executado antes da montagem do React quando importado em main.tsx.
aplicarPreferencia(modoInicial);

interface TemaState {
  modo: ModoTema;
  definirModo: (modo: ModoTema) => void;
  alternarModo: () => void;
}

export const useTemaStore = create<TemaState>((set, get) => ({
  modo: modoInicial,
  definirModo: (valor) => {
    const modo = normalizarModoTema(valor);
    aplicarPreferencia(modo);
    set({ modo });
    try {
      localStorage.setItem(CHAVE, modo);
    } catch {
      // A mudança permanece ativa na aba mesmo sem permissão de armazenamento.
    }
  },
  alternarModo: () => get().definirModo(get().modo === "dark" ? "light" : "dark"),
}));

if (typeof window !== "undefined") {
  window.addEventListener("storage", (evento) => {
    if (evento.key !== CHAVE && evento.key !== null) return;
    const modo = lerPreferencia();
    aplicarPreferencia(modo);
    useTemaStore.setState({ modo });
  });
}

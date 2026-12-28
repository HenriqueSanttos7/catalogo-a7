import ImagemProduto from "../components/ui/ImagemProduto";
import { create } from "zustand";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import type { Produto } from "../types/Produto";
import { useAuthStore } from "./authStore";
import { idClienteAutenticado } from "../utils/clienteAutenticado";

interface FavoritosStore {
  favoritos: number[];
  alternarFavorito: (produto: Produto) => boolean;
  limparFavoritos: () => void;
}

const PREFIXO = "catalogo-a7-favoritos-cliente:";

function contaAtual() {
  const { usuario, isAuthenticated } = useAuthStore.getState();
  return idClienteAutenticado(usuario, isAuthenticated);
}

function chave(id: string | number) {
  return PREFIXO + JSON.stringify(id);
}

function lerFavoritos(id: string | number | null): number[] {
  if (id === null) return [];
  try {
    const dados: unknown = JSON.parse(localStorage.getItem(chave(id)) ?? "[]");
    return Array.isArray(dados) ? [...new Set(dados.filter((item): item is number => typeof item === "number" && Number.isFinite(item)))] : [];
  } catch {
    return [];
  }
}

export const useFavoritosStore = create<FavoritosStore>((set) => ({
  favoritos: lerFavoritos(contaAtual()),

  alternarFavorito: (produto) => {
    const id = contaAtual();
    if (id === null) {
      toast.info("Entre na sua conta para favoritar produtos.");
      return false;
    }
    const favoritos = lerFavoritos(id);
    const existe = favoritos.includes(produto.id);
    const atualizados = existe ? favoritos.filter((item) => item !== produto.id) : [...favoritos, produto.id];
    try {
      localStorage.setItem(chave(id), JSON.stringify(atualizados));
      set({ favoritos: atualizados });
    } catch {
      toast.error("Não foi possível atualizar os favoritos.");
      return false;
    }

    if (existe) {
      toast.info("Produto removido dos favoritos", { description: produto.nome });
    } else {
      toast(
        <div className="flex items-center gap-3">
          <ImagemProduto src={produto.imagem} alt={produto.nome} className="h-14 w-14 shrink-0 rounded-lg border border-gray-100 bg-white object-contain p-1" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-red-500">
              <Heart size={16} fill="currentColor" /> Adicionado aos favoritos!
            </div>
            <p className="mt-1 text-sm text-gray-600">{produto.nome}</p>
          </div>
        </div>,
      );
    }
    return true;
  },

  limparFavoritos: () => {
    const id = contaAtual();
    if (id === null) return;
    try {
      localStorage.setItem(chave(id), "[]");
      set({ favoritos: [] });
    } catch {
      toast.error("Não foi possível limpar os favoritos.");
    }
  },
}));

// A lista visível acompanha a identidade da sessão; sair não apaga a lista salva.
useAuthStore.subscribe((atual, anterior) => {
  const id = idClienteAutenticado(atual.usuario, atual.isAuthenticated);
  const anteriorId = idClienteAutenticado(anterior.usuario, anterior.isAuthenticated);
  if (id !== anteriorId) useFavoritosStore.setState({ favoritos: lerFavoritos(id) });
});

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    const id = contaAtual();
    if (event.key === null || (id !== null && event.key === chave(id))) {
      useFavoritosStore.setState({ favoritos: lerFavoritos(id) });
    }
  });
}

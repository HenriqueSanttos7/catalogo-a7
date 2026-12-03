import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import type { Produto } from "../types/Produto";

interface FavoritosStore {
  favoritos: number[];
  alternarFavorito: (produto: Produto) => void;
  limparFavoritos: () => void;
}

export const useFavoritosStore = create<FavoritosStore>()(
  persist(
    (set, get) => ({
      favoritos: [],

      // ADICIONAR OU REMOVER FAVORITO
      alternarFavorito: (produto) => {
        const existe = get().favoritos.includes(produto.id);

        if (existe) {
          set((state) => ({
            favoritos: state.favoritos.filter((id) => id !== produto.id),
          }));

          toast.info("Produto removido dos favoritos", {
            description: produto.nome,
          });
        } else {
          set((state) => ({
            favoritos: [...state.favoritos, produto.id],
          }));

          toast(
            <div className="flex items-center gap-3">
              <img src={produto.imagem} alt={produto.nome} className="h-14 w-14 shrink-0 rounded-lg border border-gray-100 bg-white object-contain p-1" />

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-red-500">
                  <Heart size={16} fill="currentColor" />
                  Adicionado aos favoritos!
                </div>

                <p className="mt-1 text-sm text-gray-600">{produto.nome}</p>
              </div>
            </div>,
          );
        }
      },

      // LIMPAR FAVORITOS
      limparFavoritos: () => set({ favoritos: [] }),
    }),

    {
      name: "catalogo-a7-favoritos",
    },
  ),
);

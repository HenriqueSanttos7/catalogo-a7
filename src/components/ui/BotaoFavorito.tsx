import { Heart } from "lucide-react";
import { useFavoritosStore } from "../../stores/favoritosStore";
import type { Produto } from "../../types/Produto";

interface BotaoFavoritoProps {
  produto: Produto;
  className?: string;
  tamanho?: number;
}

export default function BotaoFavorito({ produto, className = "", tamanho = 22 }: BotaoFavoritoProps) {
  const favorito = useFavoritosStore((state) => state.favoritos.includes(produto.id));

  const alternarFavorito = useFavoritosStore((state) => state.alternarFavorito);

  return (
    <button
      type="button"
      aria-label={favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}
      aria-pressed={favorito}
      onClick={(event) => {
        event.stopPropagation();
        alternarFavorito(produto);
      }}
      className={`flex items-center justify-center rounded-full border border-gray-200 bg-white/90 p-2.5 backdrop-blur-sm transition-colors hover:border-red-400 ${className}`}
    >
      <Heart size={tamanho} strokeWidth={2} className={favorito ? "heart-pop fill-red-500 text-red-500" : "text-gray-500"} />
    </button>
  );
}

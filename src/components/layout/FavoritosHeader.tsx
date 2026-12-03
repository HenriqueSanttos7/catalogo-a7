import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useFavoritosStore } from "../../stores/favoritosStore";

interface FavoritosHeaderProps {
  className?: string;
}

export default function FavoritosHeader({ className = "" }: FavoritosHeaderProps) {
  const totalFavoritos = useFavoritosStore((state) => state.favoritos.length);

  return (
    <Link to="/favoritos" aria-label={`Meus favoritos: ${totalFavoritos} produtos`} className={`relative transition-colors hover:text-primary ${className}`}>
      <Heart size={24} strokeWidth={2} />

      {totalFavoritos > 0 && (
        <span key={totalFavoritos} className="cart-bump absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
          {totalFavoritos > 99 ? "99+" : totalFavoritos}
        </span>
      )}
    </Link>
  );
}

import type { Categoria } from "../../types/Categoria";
import { LayoutGrid } from "lucide-react";
import { iconesCategorias, type NomeIcone } from "../../utils/iconesCategorias";

interface ImagemCategoriaProps {
  categoria: Categoria;
  circular?: boolean;
  className?: string;
}

export default function ImagemCategoria({ categoria, circular = false, className = "" }: ImagemCategoriaProps) {
  const Icone = iconesCategorias[categoria.icone as NomeIcone]?.icone ?? LayoutGrid;

  return (
    <div className={`relative flex aspect-square shrink-0 items-center justify-center overflow-hidden ${circular ? "rounded-full" : "rounded-xl"} ${className}`}>
      {categoria.tipoVisual === "imagem" && categoria.imagem ? (
        <img src={categoria.imagem} alt={categoria.nome} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-primary/5 to-primary/20">
          <Icone strokeWidth={1.5} className="h-[44%] w-[44%] text-primary transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

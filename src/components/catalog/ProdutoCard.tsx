import { ShoppingCart } from "lucide-react";
import type { Produto } from "../../types/Produto";

interface ProdutoCardProps {
  produto: Produto;
}

export default function ProdutoCard({ produto }: ProdutoCardProps) {
  const precoFormatado = produto.preco.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-300 hover:shadow-lg">
      {/* IMAGEM DO PRODUTO */}
      <div className="aspect-square overflow-hidden bg-white p-4">
        <img src={produto.imagem} alt={produto.nome} loading="lazy" className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105" />
      </div>

      {/* INFORMAÇÕES DO PRODUTO */}
      <div className="flex flex-1 flex-col p-3 md:p-4">
        {/* MARCA E CÓDIGO */}
        <p className="text-[10px] uppercase tracking-wide text-gray-400 md:text-xs">
          {produto.marca} · Cód. {produto.codigo}
        </p>

        {/* NOME */}
        <h3 className="mt-2 line-clamp-2 min-h-10 text-sm font-medium md:text-base">{produto.nome}</h3>

        {/* DISPONIBILIDADE */}
        <p className={`mt-2 text-xs ${produto.estoque > 0 ? "text-green-600" : "text-red-500"}`}>{produto.estoque > 0 ? "Disponível em estoque" : "Indisponível"}</p>

        {/* PREÇO */}
        <div className="mt-auto pt-4">
          <p className="text-lg font-bold tracking-tight md:text-2xl">{precoFormatado}</p>

          {/* BOTÃO ADICIONAR */}
          <button type="button" disabled={produto.estoque === 0} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-2 py-3 text-xs font-medium text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 md:text-sm">
            <ShoppingCart size={17} strokeWidth={1.5} />
            Adicionar
          </button>
        </div>
      </div>
    </article>
  );
}

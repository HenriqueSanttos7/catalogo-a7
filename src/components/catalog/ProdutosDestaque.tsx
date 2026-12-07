import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useProdutos } from "../../hooks/useProdutos";
import ProdutoCard from "./ProdutoCard";

export default function ProdutosDestaque() {
  const produtos = useProdutos();
  const produtosDestaque = produtos.filter((produto) => produto.destaque);

  return (
    <section className="mt-10">
      {/* TÍTULO DA SEÇÃO */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight md:text-2xl">Produtos em destaque</h2>

        <Link to="/produtos" className="flex shrink-0 items-center gap-2 text-sm font-medium text-primary-hover">
          Ver todos
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* GRADE DE PRODUTOS */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
        {produtosDestaque.map((produto) => (
          <ProdutoCard key={produto.id} produto={produto} />
        ))}
      </div>
    </section>
  );
}

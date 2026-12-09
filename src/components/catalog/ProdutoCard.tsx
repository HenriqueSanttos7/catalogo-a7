import { ShoppingCart } from "lucide-react";
import type { Produto } from "../../types/Produto";
import BotaoFavorito from "../ui/BotaoFavorito";
import { useCarrinhoStore } from "../../stores/carrinhoStore";
import { Link } from "react-router-dom";
import { useFuncionalidades } from "../../hooks/useFuncionalidades";

interface ProdutoCardProps {
  produto: Produto;
}

export default function ProdutoCard({ produto }: ProdutoCardProps) {
  const funcionalidades = useFuncionalidades();
  const disponivel = produto.disponivelVenda !== false && produto.estoque > 0;

  // FORMATAÇÃO MONETÁRIA
  function formatarPreco(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  // VERIFICA SE EXISTE DESCONTO
  const temDesconto =
    produto.precoAntigo !== undefined && produto.precoAntigo > produto.preco;

  // ADICIONAR PRODUTO AO CARRINHO
  const adicionarProduto = useCarrinhoStore((state) => state.adicionarProduto);
  function adicionarAoCarrinho() {
    if (!disponivel) return;
    adicionarProduto(produto);
  }

  return (
    <article className="card-hover group relative flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
      {/* FAIXA PROMOCIONAL */}
      {produto.promocaoSite && funcionalidades.exibirPrecos && (
        <div className="absolute inset-x-0 top-0 z-10 bg-secondary px-2 py-2 text-center text-[12px] font-bold uppercase text-white">
          OFERTA EXCLUSIVA SITE
        </div>
      )}

      {/* BOTÃO DE FAVORITAR */}
      {funcionalidades.favoritos && (
        <BotaoFavorito
          produto={produto}
          tamanho={20}
          className={`absolute right-3 z-20 ${produto.promocaoSite && funcionalidades.exibirPrecos ? "top-12" : "top-3"}`}
        />
      )}

      {/* IMAGEM DO PRODUTO */}
      <Link
        to={`/produto/${produto.id}`}
        className="block aspect-5/4 shrink-0 overflow-hidden bg-white p-3 pt-8"
      >
        <img
          src={produto.imagem}
          alt={produto.nome}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-400 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </Link>

      {/* INFORMAÇÕES DO PRODUTO */}
      <div className="flex flex-1 flex-col p-1 md:p-3">
        {/* MARCA E CÓDIGO */}
        <p className="text-[10px] uppercase tracking-wide text-gray-400 md:text-xs">
          {produto.marca} · Cód. {produto.codigo}
        </p>

        {/* NOME DO PRODUTO */}
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-medium md:text-base">
          <Link
            to={`/produto/${produto.id}`}
            className="transition-colors hover:text-primary-hover"
          >
            {produto.nome}
          </Link>
        </h3>

        {/* DISPONIBILIDADE */}
        <p
          className={`mt-2 text-xs ${produto.estoque > 0 ? "text-green-600" : "text-red-500"}`}
        >
          {produto.estoque > 0 ? "Disponível em estoque" : "Indisponível"}
        </p>

        {/* ÁREA DE PREÇOS */}
        {funcionalidades.exibirPrecos && (
          <>
            <div className="mt-auto pt-2">
              {/* PREÇO ANTIGO */}
              <div className="min-h-5">
                {temDesconto && produto.precoAntigo !== undefined && (
                  <p className="text-xs text-gray-400">
                    De:{" "}
                    <span className="line-through">
                      {formatarPreco(produto.precoAntigo)}
                    </span>
                  </p>
                )}
              </div>

              {/* PREÇO PRINCIPAL */}
              <div className="flex flex-wrap items-baseline gap-x-2">
                <p className="text-lg font-bold tracking-tight text-primary md:text-2xl">
                  {formatarPreco(produto.preco)}
                </p>

                {produto.formaPagamento && (
                  <span className="text-sm font-medium text-secondary">
                    {produto.formaPagamento}
                  </span>
                )}
              </div>

              {/* PREÇO NO CREDIÁRIO */}
              <div className="mt-1 min-h-5">
                {produto.precoCrediario !== undefined && (
                  <p className="text-xs text-gray-500">
                    <span className="font-medium text-foreground">
                      {formatarPreco(produto.precoCrediario)}
                    </span>{" "}
                    no crediário
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {/* BOTÃO ADICIONAR */}
        {funcionalidades.carrinho && (
          <>
            <button
              type="button"
              onClick={adicionarAoCarrinho}
              disabled={!disponivel}
              className="btn-slide mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-2 py-3 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
            >
              <ShoppingCart
                size={17}
                strokeWidth={1.5}
              />
              Adicionar
            </button>
          </>
        )}
      </div>
    </article>
  );
}

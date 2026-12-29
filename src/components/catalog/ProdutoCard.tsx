import { obterConfiguracaoComercial, unidadeProduto, regrasQuantidade, formatarQuantidade } from "../../utils/regrasComerciais";
import BotaoIndisponibilidade from "./BotaoIndisponibilidade";
import { disponivelParaVenda, obterConfiguracaoEstoque, textoEstoque } from "../../utils/politicaEstoque";
import { rotaProduto } from "../../utils/seoCatalogo";
import ImagemProduto from "../ui/ImagemProduto";
import { ShoppingCart } from "lucide-react";
import type { Produto } from "../../types/Produto";
import BotaoFavorito from "../ui/BotaoFavorito";
import { useCarrinhoStore } from "../../stores/carrinhoStore";
import { Link } from "react-router-dom";
import { useFuncionalidades } from "../../hooks/useFuncionalidades";
import { useEmpresaStore } from "../../stores/empresaStore";
import { obterConfiguracaoCards } from "../../utils/configuracaoCards";

interface ProdutoCardProps {
  produto: Produto;
}

export default function ProdutoCard({ produto }: ProdutoCardProps) {
  const funcionalidades = useFuncionalidades();
  const configuracao = useEmpresaStore((state) => state.configuracoes.cardsProduto);
  const card = obterConfiguracaoCards(configuracao);
  const marcaCodigo = [card.marca ? produto.marca : "", card.codigo && produto.codigo ? `Cód. ${produto.codigo}` : ""].filter(Boolean).join(" · ");
  const exibirPrecos = funcionalidades.exibirPrecos && card.preco;
  const comercial = obterConfiguracaoComercial(useEmpresaStore((s) => s.configuracoes.comercial));
  const { minimo, incremento } = regrasQuantidade(produto);
  const estoque = useEmpresaStore((state) => state.configuracoes.estoque);
  const politica = obterConfiguracaoEstoque(estoque);
  const disponivel = disponivelParaVenda(produto);
  const exibirOfertaSite = card.promocaoSite && produto.promocaoSite === true;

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
      {exibirOfertaSite && (
        <div className="absolute inset-x-0 top-0 z-10 bg-primary bg-degrade px-2 py-2 text-center text-[12px] font-bold uppercase text-white">
          OFERTA EXCLUSIVA SITE
        </div>
      )}

      {/* BOTÃO DE FAVORITAR */}
      {funcionalidades.favoritos && (
        <BotaoFavorito
          produto={produto}
          tamanho={20}
          className={`absolute right-3 z-20 ${exibirOfertaSite ? "top-12" : "top-3"}`}
        />
      )}

      {/* IMAGEM DO PRODUTO */}
      <Link
        to={rotaProduto(produto)}
        className="block aspect-4/4 shrink-0 overflow-hidden bg-white p-3 pt-8"
      >
        <ImagemProduto
          src={produto.imagem}
          alt={produto.nome}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-400 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </Link>

      {/* INFORMAÇÕES DO PRODUTO */}
      <div className="flex flex-1 flex-col p-3 md:p-2">
        {/* MARCA E CÓDIGO */}
        {marcaCodigo && <p className="text-[10px] uppercase tracking-wide text-gray-400 md:text-xs">{marcaCodigo}</p>}

        {/* NOME DO PRODUTO */}
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-medium md:text-base">
          <Link
            to={rotaProduto(produto)}
            className="transition-colors hover:text-primary-hover"
          >
            {produto.nome}
          </Link>
        </h3>

        {/* DISPONIBILIDADE */}
        {card.estoque && (
          <p className={`mt-2 text-xs ${disponivel ? "text-green-600" : "text-red-500"}`}>
            {textoEstoque(produto, politica)}
          </p>
        )}

        {(comercial.exibirUnidade || minimo !== 1 || incremento !== 1) && <p className="mt-1 text-xs text-gray-500">Unidade: {unidadeProduto(produto)}{(minimo !== 1 || incremento !== 1) ? " · Mín. " + formatarQuantidade(minimo) : ""}</p>}
        {exibirPrecos && produto.precoSobConsulta && <p className="mt-auto pt-3 text-sm font-semibold text-primary">{comercial.mensagemPrecoConsulta}</p>}
        {/* ÁREA DE PREÇOS */}
        {exibirPrecos && !produto.precoSobConsulta && (
          <>
            <div className="mt-auto pt-2">
              {/* PREÇO ANTIGO */}
              {card.precoAntigo && <div className="min-h-5">
                {temDesconto && produto.precoAntigo !== undefined && (
                  <p className="text-xs text-gray-400">
                    De:{" "}
                    <span className="line-through">
                      {formatarPreco(produto.precoAntigo)}
                    </span>
                  </p>
                )}
              </div>}

              {/* PREÇO PRINCIPAL */}
              <div className="flex flex-wrap items-baseline gap-x-2">
                <p className="text-lg font-bold tracking-tight text-primary md:text-2xl">
                  {formatarPreco(produto.preco)}
                  {(comercial.exibirUnidade || minimo !== 1 || incremento !== 1) && <span className="text-xs font-normal"> / {unidadeProduto(produto)}</span>}
                </p>

                {card.formaPagamento && produto.formaPagamento && (
                  <span className="text-sm font-medium text-secondary">
                    {produto.formaPagamento}
                  </span>
                )}
              </div>

              {/* PREÇO NO CREDIÁRIO */}
              {card.crediario && <div className="mt-1 min-h-5">
                {produto.precoCrediario !== undefined && (
                  <p className="text-xs text-gray-500">
                    <span className="font-medium text-foreground">
                      {formatarPreco(produto.precoCrediario)}
                    </span>{" "}
                    no crediário
                  </p>
                )}
              </div>}
            </div>
          </>
        )}

        {/* BOTÃO ADICIONAR */}
        {disponivel && funcionalidades.carrinho && (
          <div className={exibirPrecos ? "pt-4" : "mt-auto pt-4"}>
            <button
              type="button"
              onClick={adicionarAoCarrinho}
              disabled={!disponivel}
              className="btn-slide flex w-full items-center justify-center gap-2 rounded-lg px-2 py-3 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
            >
              <ShoppingCart
                size={17}
                strokeWidth={1.5}
              />
              Adicionar
            </button>
          </div>
        )}
        {!disponivel && (funcionalidades.carrinho || politica.acaoIndisponivel !== "bloquear") && (
          <div className={exibirPrecos ? "pt-4" : "mt-auto pt-4"}>
            <BotaoIndisponibilidade produto={produto} compacto />
          </div>
        )}
      </div>
    </article>
  );
}

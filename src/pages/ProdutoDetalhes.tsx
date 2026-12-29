import { ajustarQuantidade, formatarQuantidade, obterConfiguracaoComercial, quantidadeComUnidade, quantidadeValida as validarQuantidade, regrasQuantidade, somarQuantidade, unidadeProduto } from "../utils/regrasComerciais";
import BotaoIndisponibilidade from "../components/catalog/BotaoIndisponibilidade";
import { disponivelParaVenda, limiteEstoque, obterConfiguracaoEstoque, textoEstoque } from "../utils/politicaEstoque";
import GaleriaProduto from "../components/catalog/GaleriaProduto";
import CompartilharProduto from "../components/catalog/CompartilharProduto";
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ShoppingCart, Minus, Plus, Truck, ChevronRight, Package } from "lucide-react";
import { useEmpresaStore } from "../stores/empresaStore";
import { useProdutos } from "../hooks/useProdutos";
import { useRegistrarVisualizacao } from "../hooks/useHistoricoVisualizados";
import { useFuncionalidades } from "../hooks/useFuncionalidades";
import ProdutosSemelhantes from "../components/catalog/ProdutosSemelhantes";
import { useCarrinhoStore } from "../stores/carrinhoStore";

import ScrollReveal from "../components/ui/ScrollReveal";

export default function ProdutoDetalhes() {
  const { id } = useParams();
  const empresa = useEmpresaStore((state) => state.configuracoes);
  const funcionalidades = useFuncionalidades();

  const [selecao, setSelecao] = useState<{ id?: string; quantidade: number }>({ quantidade: 0 });

  const produtos = useProdutos();
  const produto = produtos.find((item) => String(item.id) === id);
  useRegistrarVisualizacao(produto?.id);
  const politica = obterConfiguracaoEstoque(empresa.estoque);
  const disponivel = disponivelParaVenda(produto);
  const itensCarrinho = useCarrinhoStore((s) => s.itens);
  const jaNoCarrinho = itensCarrinho.find((item) => item.produto.id === produto?.id)?.quantidade ?? 0;
  const comercial = obterConfiguracaoComercial(empresa.comercial);
  const { minimo, incremento } = regrasQuantidade(produto);
  const minimoAdicao = jaNoCarrinho > 0 ? incremento : minimo;
  const restante = produto && (jaNoCarrinho === 0 || validarQuantidade(produto, jaNoCarrinho)) ? Math.max(0, somarQuantidade(limiteEstoque(produto), -jaNoCarrinho)) : 0;
  const quantidadeValida = ajustarQuantidade(selecao.id === id && selecao.quantidade > 0 ? selecao.quantidade : minimoAdicao, minimoAdicao, incremento, restante);
  const setQuantidade = (quantidade: number) => setSelecao({ id, quantidade });
  const adicionarProduto = useCarrinhoStore((state) => state.adicionarProduto);

  if (!produto) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-2xl font-semibold">Produto não encontrado</h2>

        <Link to="/" className="mt-4 inline-block text-primary">
          Voltar ao catálogo
        </Link>
      </div>
    );
  }

  function formatarPreco(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  return (
    <section className="pb-8">
      {/* CAMINHO DE NAVEGAÇÃO */}
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-gray-500">
        <Link to="/" className="hover:text-primary">
          Início
        </Link>

        <ChevronRight size={14} />
        <span>Produtos</span>

        <ChevronRight size={14} />
        <span>{produto.nome}</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
        {/* GALERIA DE IMAGENS */}
        <GaleriaProduto key={produto.id} produto={produto} mostrarFavorito={funcionalidades.favoritos} />

        {/* INFORMAÇÕES DO PRODUTO */}
        <div>
          {produto.promocaoSite && <span className="inline-flex w-fit rounded-md bg-primary px-3 py-1.5 text-xs font-semibold uppercase text-white">OFERTA EXCLUSIVA SITE</span>}

          <p className="mt-4 text-xs uppercase tracking-wider text-gray-400">
            {produto.marca} · Cód. {produto.codigo}
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-4xl">{produto.nome}</h1>

          {/* ESTOQUE */}
          <div className={`mt-4 flex items-center gap-2 text-sm ${disponivel ? "text-green-600" : "text-red-500"}`}>
            <Package size={18} strokeWidth={1.5} />

            {textoEstoque(produto, politica)}
          </div>

          {/* INFORMAÇÕES DE FRETE */}
          {empresa.frete.exibirAviso && (
            <div className="mt-5 flex items-center gap-2 border-t border-gray-200 pt-4 text-sm">
              <Truck size={20} strokeWidth={1.5} className="shrink-0 text-green-700" />

              <p className="text-gray-500">
                <span className="font-medium text-green-700">{empresa.frete.mensagem}</span>

                {empresa.frete.freteGratis && <strong> {formatarPreco(empresa.frete.valorMinimo)}</strong>}
              </p>
            </div>
          )}

          {/* PREÇOS */}
          {funcionalidades.exibirPrecos && !produto.precoSobConsulta && (
            <div className="mt-6 border-y border-gray-200 py-6">
              {produto.precoAntigo !== undefined && produto.precoAntigo > produto.preco && (
                <p className="text-sm text-gray-400">
                  De: <span className="line-through">{formatarPreco(produto.precoAntigo)}</span>
                </p>
              )}

              <div className="flex flex-wrap items-baseline gap-2">
                <p className="text-4xl font-bold tracking-tight text-primary">{formatarPreco(produto.preco)}{(comercial.exibirUnidade || minimo !== 1 || incremento !== 1) && <span className="text-base font-normal"> / {unidadeProduto(produto)}</span>}</p>

                <span className="text-sm text-primary-hover">{produto.formaPagamento}</span>
              </div>

              {produto.precoCrediario !== undefined && (
                <p className="mt-2 text-sm text-gray-500">
                  <strong>{formatarPreco(produto.precoCrediario)}</strong> no crediário
                </p>
              )}
            </div>
          )}

          {(!funcionalidades.exibirPrecos || produto.precoSobConsulta) && (
            <div className="mt-6 border-y border-gray-200 py-6">
              <p className="text-lg font-medium text-primary">{comercial.mensagemPrecoConsulta}</p>
            </div>
          )}

          {(comercial.exibirUnidade || minimo !== 1 || incremento !== 1) && <p className="mt-3 text-sm text-gray-500">Unidade: {unidadeProduto(produto)} · Mínimo: {formatarQuantidade(minimo)} · Incremento: {formatarQuantidade(incremento)}</p>}
          {/* QUANTIDADE E CARRINHO */}
          {funcionalidades.carrinho && disponivel && (
            <div className="mt-6 flex flex-wrap gap-3">
              <div className="flex items-center rounded-xl border border-gray-200 bg-white">
                <button type="button" aria-label="Diminuir quantidade" disabled={quantidadeValida <= minimoAdicao || quantidadeValida === 0} onClick={() => setQuantidade(somarQuantidade(quantidadeValida, -incremento))} className="p-4 disabled:opacity-30">
                  <Minus size={18} />
                </button>

                <span className="min-w-8 text-center font-medium">{quantidadeComUnidade(produto, quantidadeValida, comercial.exibirUnidade)}</span>

                <button type="button" aria-label="Aumentar quantidade" disabled={quantidadeValida === 0 || quantidadeValida >= restante} onClick={() => setQuantidade(somarQuantidade(quantidadeValida, incremento))} className="p-4 disabled:opacity-30">
                  <Plus size={18} />
                </button>
              </div>

              <button
                type="button"
                disabled={!disponivel || quantidadeValida === 0}
                onClick={() => {
                  if (!disponivel || quantidadeValida === 0) return;
                  adicionarProduto(produto, quantidadeValida);
                }}
                className="btn-slide flex flex-1 items-center justify-center gap-3 rounded-xl px-5 py-4 text-sm font-medium disabled:opacity-50"
              >
                <ShoppingCart size={22} strokeWidth={1.5} />
                {quantidadeValida === 0 ? "Limite no carrinho" : "Adicionar ao carrinho"}
              </button>
            </div>
          )}

          {!disponivel && (funcionalidades.carrinho || politica.acaoIndisponivel !== "bloquear") && (
            <div className="mt-6"><BotaoIndisponibilidade produto={produto} /></div>
          )}
          <div className="mt-4">
            <CompartilharProduto key={produto.id} produto={produto} />
          </div>
        </div>
      </div>

      {/* DESCRIÇÃO */}
      <div className="mt-12 rounded-xl border border-gray-200 bg-white p-6 md:p-8">
        <h2 className="text-xl font-semibold">Descrição do produto</h2>

        <p
          className="mt-4 
        whitespace-pre-line text-sm leading-relaxed text-gray-600"
        >
          {produto.descricao}
        </p>
      </div>

      {/* ESPECIFICAÇÕES TÉCNICAS */}
      {produto.especificacoes && (
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 md:p-8">
          <h2 className="mb-5 text-xl font-semibold">Especificações técnicas</h2>

          <div className="overflow-hidden rounded-lg border border-gray-100">
            {Object.entries(produto.especificacoes).map(([nome, valor]) => (
              <div key={nome} className="grid grid-cols-2 gap-4 px-4 py-3 text-sm odd:bg-gray-50">
                <span className="font-medium">{nome}</span>
                <span className="text-gray-600">{valor}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PRODUTOS SEMELHANTES */}
      <ScrollReveal>
        <ProdutosSemelhantes produtoAtual={produto} />
      </ScrollReveal>
    </section>
  );
}

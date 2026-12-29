import { quantidadeComUnidade, unidadeProduto, obterConfiguracaoComercial, somarQuantidade, subtotalEstimado, totalLinhaCentavos } from "../utils/regrasComerciais";
import { rotaProduto } from "../utils/seoCatalogo";
import { useValidacaoCarrinho } from "../hooks/useValidacaoCarrinho";
import ImagemProduto from "../components/ui/ImagemProduto";
import { Link } from "react-router-dom";
import { useState } from "react";
import ModalConfirmacao from "../components/ui/ModalConfirmacao";
import {
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  ArrowLeft,
  ChevronRight,
} from "lucide-react";
import EnviarPedido from "../components/cart/EnviarPedido";

import { useCarrinhoStore } from "../stores/carrinhoStore";
import { useEmpresaStore } from "../stores/empresaStore";
import { useFuncionalidades } from "../hooks/useFuncionalidades";

export default function Carrinho() {
  const funcionalidades = useFuncionalidades();
  const empresa = useEmpresaStore((state) => state.configuracoes);

  const [confirmarLimpeza, setConfirmarLimpeza] = useState(false);

  const { situacoes, temProblemas, itensAtuais: itens } = useValidacaoCarrinho();
  const comercial = obterConfiguracaoComercial(empresa.comercial);
  const removerProduto = useCarrinhoStore((state) => state.removerProduto);
  const alterarQuantidade = useCarrinhoStore(
    (state) => state.alterarQuantidade
  );
  const limparCarrinho = useCarrinhoStore((state) => state.limparCarrinho);

  // TOTAL DE ITENS
  const totalItens = itens.length;

  // SUBTOTAL EM CENTAVOS
  const subtotal = subtotalEstimado(itens, funcionalidades.exibirPrecos);

  // FORMATAÇÃO MONETÁRIA
  function formatarPreco(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  return (
    <section className="pb-8">
      {/* CAMINHO DE NAVEGAÇÃO */}
      <div className="mb-6 flex items-center gap-2 text-xs text-gray-500">
        <Link
          to="/"
          className="hover:text-primary"
        >
          Início
        </Link>

        <ChevronRight size={14} />

        <span>Meu carrinho</span>
      </div>

      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
        Meu carrinho
      </h1>

      <p className="mt-2 text-sm text-gray-500">
        Confira os produtos selecionados.
      </p>

      {itens.length === 0 ? (
        /* CARRINHO VAZIO */
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-20 text-center">
          <ShoppingCart
            size={64}
            strokeWidth={1}
            className="text-gray-300"
          />

          <h2 className="mt-6 text-xl font-semibold">
            Seu carrinho está vazio
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Explore nosso catálogo e adicione seus produtos.
          </p>

          <Link
            to="/produtos"
            className="mt-6 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-hover"
          >
            Explorar produtos
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* LISTA DE PRODUTOS */}
          <div className="min-w-0 rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-gray-200 p-5">
              <h2 className="font-semibold">Produtos ({totalItens})</h2>

              <button
                type="button"
                onClick={() => setConfirmarLimpeza(true)}
                className="text-xs text-red-500 hover:underline"
              >
                Limpar carrinho
              </button>
            </div>
            <ModalConfirmacao
              aberto={confirmarLimpeza}
              titulo="Limpar carrinho?"
              descricao="Todos os produtos serão removidos do seu carrinho."
              textoConfirmar="Sim, limpar"
              onCancelar={() => setConfirmarLimpeza(false)}
              onConfirmar={limparCarrinho}
            />
            
            {itens.map(({ produto, quantidade }) => (
              <article
                key={produto.id}
                className="flex flex-wrap items-center gap-4 border-b border-gray-100 p-4 last:border-b-0 md:p-5"
              >
                {/* IMAGEM */}
                <Link
                  to={rotaProduto(produto)}
                  className="h-20 w-20 shrink-0 md:h-28 md:w-28"
                >
                  <ImagemProduto
                    src={produto.imagem}
                    alt={produto.nome}
                    className="h-full w-full object-contain"
                  />
                </Link>

                {/* INFORMAÇÕES */}
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-400">
                    {produto.marca} · Cód. {produto.codigo}
                  </p>

                  <Link
                    to={rotaProduto(produto)}
                    className="mt-1 block text-sm font-medium hover:text-primary-hover md:text-base"
                  >
                    {produto.nome}
                  </Link>

                  {funcionalidades.exibirPrecos && !produto.precoSobConsulta && (
                    <p className="mt-2 text-sm text-gray-500">
                      {formatarPreco(produto.preco)} / {unidadeProduto(produto)}{" "}
                      {produto.formaPagamento}
                    </p>
                  )}

                  {funcionalidades.exibirPrecos && produto.precoSobConsulta && <p className="mt-2 text-sm font-medium text-primary">{comercial.mensagemPrecoConsulta}</p>}
                  {situacoes.get(produto.id)?.mensagem && (
                    <p role="status" className="mt-2 text-xs font-medium text-red-600">{situacoes.get(produto.id)?.mensagem}</p>
                  )}
                  {situacoes.get(produto.id)?.mensagem && !!situacoes.get(produto.id)?.limite && <button type="button" onClick={() => alterarQuantidade(produto.id, quantidade)} className="mt-2 text-xs font-medium text-primary underline">Ajustar quantidade</button>}
                  {/* QUANTIDADE */}
                  <div className="mt-3 inline-flex items-center rounded-lg border border-gray-200">
                    <button
                      type="button"
                      aria-label="Diminuir quantidade"
                      disabled={quantidade <= (situacoes.get(produto.id)?.minimo ?? 1) || !(situacoes.get(produto.id)?.limite)}
                      onClick={() =>
                        alterarQuantidade(produto.id, somarQuantidade(quantidade, -(situacoes.get(produto.id)?.incremento ?? 1)))
                      }
                      className="p-2 disabled:opacity-30"
                    >
                      <Minus size={16} />
                    </button>

                    <span className="min-w-8 text-center text-sm font-medium">
                      {quantidadeComUnidade(produto, quantidade, comercial.exibirUnidade)}
                    </span>

                    <button
                      type="button"
                      aria-label="Aumentar quantidade"
                      disabled={quantidade >= (situacoes.get(produto.id)?.limite ?? 0)}
                      onClick={() =>
                        alterarQuantidade(produto.id, somarQuantidade(quantidade, situacoes.get(produto.id)?.incremento ?? 1))
                      }
                      className="p-2 disabled:opacity-30"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                {/* PREÇO TOTAL E REMOÇÃO */}
                <div className="flex w-full items-center justify-between gap-3 border-t border-gray-100 pt-3 sm:w-auto sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                  {funcionalidades.exibirPrecos && !produto.precoSobConsulta && (
                    <p className="font-semibold text-primary-hover">
                      {formatarPreco(
                        totalLinhaCentavos(produto.preco, quantidade) / 100
                      )}
                    </p>
                  )}

                  <button
                    type="button"
                    aria-label={`Remover ${produto.nome}`}
                    onClick={() => removerProduto(produto.id)}
                    className="p-2 text-gray-400 transition-colors hover:text-red-500"
                  >
                    <Trash2
                      size={19}
                      strokeWidth={1.5}
                    />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* RESUMO DO PEDIDO */}
          <aside className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-xl font-semibold">Resumo do pedido</h2>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-gray-500">Produtos distintos</span>
                <span>{totalItens}</span>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-gray-500">Frete</span>
                <span>A consultar</span>
              </div>
            </div>

            {funcionalidades.exibirPrecos && (
              <div className="mt-6 flex items-center justify-between gap-2 border-t border-gray-200 pt-6">
                <span className="font-medium">Subtotal</span>

                <span className="text-2xl font-bold text-primary-hover">
                  {subtotal === null ? "A consultar" : formatarPreco(subtotal)}
                </span>
              </div>
            )}

            <p className="mt-3 text-xs leading-relaxed text-gray-500">
              Valores sujeitos à confirmação de estoque e condições comerciais.
            </p>

            {comercial.valorMinimoPedido > 0 && <p className="mt-3 rounded-lg border border-gray-200 p-3 text-xs text-gray-600">Pedido mínimo: {formatarPreco(comercial.valorMinimoPedido)}. {subtotal === null ? "Valor a confirmar pela empresa." : "Conferido conforme a forma de pagamento escolhida."}</p>}
            {temProblemas && <p role="status" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">Revise os produtos indisponíveis e as regras de quantidade antes de enviar o pedido.</p>}
            {/* ENVIO DO PEDIDO */}
            {empresa.funcionalidades.pedidosWhatsApp && <EnviarPedido />}

            <Link
              to="/produtos"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-primary px-4 py-3 text-sm font-medium text-primary-hover transition-colors hover:bg-blue-50"
            >
              <ArrowLeft size={18} />
              Continuar explorando
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
}

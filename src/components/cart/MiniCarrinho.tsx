import { useEmpresaStore } from "../../stores/empresaStore";
import { quantidadeComUnidade, unidadeProduto, obterConfiguracaoComercial, somarQuantidade, subtotalEstimado, totalLinhaCentavos } from "../../utils/regrasComerciais";
import { rotaProduto } from "../../utils/seoCatalogo";
import { useValidacaoCarrinho } from "../../hooks/useValidacaoCarrinho";
import ImagemProduto from "../ui/ImagemProduto";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { X, ShoppingCart, Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { useFuncionalidades } from "../../hooks/useFuncionalidades";
import { useCarrinhoStore } from "../../stores/carrinhoStore";

interface MiniCarrinhoProps {
  aberto: boolean;
  fechar: () => void;
}

export default function MiniCarrinho({ aberto, fechar }: MiniCarrinhoProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const funcionalidades = useFuncionalidades();
  const empresa = useEmpresaStore((s) => s.configuracoes);

  const { situacoes, temProblemas, itensAtuais: itens } = useValidacaoCarrinho();
  const comercial = obterConfiguracaoComercial(empresa.comercial);
  const removerProduto = useCarrinhoStore((state) => state.removerProduto);
  const alterarQuantidade = useCarrinhoStore((state) => state.alterarQuantidade);

  // QUANTIDADE TOTAL
  const totalItens = itens.length;

  // SUBTOTAL
  const subtotal = subtotalEstimado(itens, funcionalidades.exibirPrecos);

  // FORMATAÇÃO MONETÁRIA
  function formatarPreco(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  // CONTROLE DE ABERTURA E ROLAGEM
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (aberto) {
      if (!dialog.open) dialog.showModal();

      const overflowAnterior = document.body.style.overflow;

      document.body.style.overflow = "hidden";

      return () => {
        document.body.style.overflow = overflowAnterior;

        if (dialog.open) dialog.close();
      };
    } else if (dialog.open) {
      dialog.close();
    }
  }, [aberto]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="titulo-mini-carrinho"
      onCancel={(event) => {
        event.preventDefault();
        fechar();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          fechar();
        }
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md border-0 bg-white p-0 shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex h-full flex-col">
        {/* CABEÇALHO */}
        <div className="flex items-center justify-between gap-3 border-b border-gray-200 p-5">
          <div>
            <h2 id="titulo-mini-carrinho" className="text-xl font-semibold">
              Meu carrinho
            </h2>

            <p className="mt-1 text-sm text-gray-500">{totalItens} produtos selecionados</p>
          </div>

          <button type="button" onClick={fechar} aria-label="Fechar carrinho" className="rounded-full p-2 transition-colors hover:bg-gray-100">
            <X size={24} strokeWidth={1.5} />
          </button>
        </div>

        {/* LISTA DE PRODUTOS */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {itens.length === 0 ? (
            /* CARRINHO VAZIO */
            <div className="flex flex-col items-center px-6 py-20 text-center">
              <ShoppingCart size={56} strokeWidth={1} className="text-gray-300" />

              <h3 className="mt-5 font-semibold">Seu carrinho está vazio</h3>

              <p className="mt-2 text-sm text-gray-500">Adicione produtos para montar seu pedido.</p>

              <button type="button" onClick={fechar} className="mt-5 rounded-lg bg-primary px-5 py-3 text-sm text-white">
                Explorar produtos
              </button>
            </div>
          ) : (
            itens.map(({ produto, quantidade }) => (
              <article key={produto.id} className="flex items-start gap-4 border-b border-gray-100 p-5">
                {/* IMAGEM */}
                <Link to={rotaProduto(produto)} onClick={fechar} className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-gray-100">
                  <ImagemProduto src={produto.imagem} alt={produto.nome} className="h-full w-full object-contain p-2" />
                </Link>

                {/* INFORMAÇÕES */}
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-400">Cód. {produto.codigo}</p>

                  <Link to={rotaProduto(produto)} onClick={fechar} className="mt-1 block text-sm font-medium hover:text-primary">
                    {produto.nome}
                  </Link>

                  {funcionalidades.exibirPrecos && !produto.precoSobConsulta && (
                    <>
                      <p className="mt-2 font-semibold text-primary-hover">{formatarPreco(totalLinhaCentavos(produto.preco, quantidade) / 100)}</p>

                      <p className="text-xs text-gray-400">{formatarPreco(produto.preco)} / {unidadeProduto(produto)}</p>
                    </>
                  )}

                  {funcionalidades.exibirPrecos && produto.precoSobConsulta && <p className="mt-2 text-sm font-medium text-primary">{comercial.mensagemPrecoConsulta}</p>}
                  {situacoes.get(produto.id)?.mensagem && (
                    <p role="status" className="mt-2 text-xs font-medium text-red-600">{situacoes.get(produto.id)?.mensagem}</p>
                  )}
                  {situacoes.get(produto.id)?.mensagem && !!situacoes.get(produto.id)?.limite && <button type="button" onClick={() => alterarQuantidade(produto.id, quantidade)} className="mt-2 text-xs font-medium text-primary underline">Ajustar quantidade</button>}
                  {/* CONTROLES DE QUANTIDADE */}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-lg border border-gray-200">
                      <button type="button" aria-label="Diminuir quantidade" disabled={quantidade <= (situacoes.get(produto.id)?.minimo ?? 1) || !(situacoes.get(produto.id)?.limite)} onClick={() => alterarQuantidade(produto.id, somarQuantidade(quantidade, -(situacoes.get(produto.id)?.incremento ?? 1)))} className="p-2 disabled:opacity-30">
                        <Minus size={15} />
                      </button>

                      <span className="min-w-8 text-center text-sm">{quantidadeComUnidade(produto, quantidade, comercial.exibirUnidade)}</span>

                      <button type="button" aria-label="Aumentar quantidade" disabled={quantidade >= (situacoes.get(produto.id)?.limite ?? 0)} onClick={() => alterarQuantidade(produto.id, somarQuantidade(quantidade, situacoes.get(produto.id)?.incremento ?? 1))} className="p-2 disabled:opacity-30">
                        <Plus size={15} />
                      </button>
                    </div>

                    {/* REMOVER PRODUTO */}
                    <button type="button" aria-label={`Remover ${produto.nome}`} onClick={() => removerProduto(produto.id)} className="p-2 text-gray-400 hover:text-red-500">
                      <Trash2 size={18} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {/* RODAPÉ DO MINI CARRINHO */}
        {itens.length > 0 && (
          <div className="border-t border-gray-200 bg-white p-5">
            {funcionalidades.exibirPrecos && (
              <div className="flex items-center justify-between">
                <span className="font-medium">Subtotal</span>
                <span className="text-2xl font-bold text-primary-hover">{subtotal === null ? "A consultar" : formatarPreco(subtotal)}</span>
              </div>
            )}

            <p className="mt-2 text-xs text-gray-500">Frete e condições comerciais a confirmar.</p>

            {comercial.valorMinimoPedido > 0 && <p className="mt-3 rounded-lg border border-gray-200 p-3 text-xs text-gray-600">Pedido mínimo: {formatarPreco(comercial.valorMinimoPedido)}. {subtotal === null ? "Valor a confirmar pela empresa." : "Conferido conforme a forma de pagamento escolhida."}</p>}
            {temProblemas && <p role="status" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">Revise os produtos indisponíveis e as regras de quantidade antes de enviar o pedido.</p>}
            {/* IR PARA O CARRINHO */}
            <Link to="/carrinho" onClick={fechar} className="btn-slide mt-5 flex w-full items-center justify-center gap-3 rounded-xl px-4 py-4 text-sm font-medium">
              Ir para o carrinho
              <ArrowRight size={19} strokeWidth={1.5} />
            </Link>

            {/* CONTINUAR NAVEGANDO */}
            <button type="button" onClick={fechar} className="mt-3 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium transition-colors hover:bg-gray-50">
              Continuar explorando
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}

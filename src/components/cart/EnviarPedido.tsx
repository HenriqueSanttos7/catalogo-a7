import { useRef, useState } from "react";
import { X, Truck, Store } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

import { useCarrinhoStore } from "../../stores/carrinhoStore";
import { useEmpresaStore } from "../../stores/empresaStore";

export default function EnviarPedido() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const empresa = useEmpresaStore((state) => state.configuracoes);
  const itens = useCarrinhoStore((state) => state.itens);
  const funcionalidades = empresa.funcionalidades;

  const [nome, setNome] = useState("");
  const [recebimentoSelecionado, setRecebimento] = useState<"retirada" | "entrega">(empresa.permiteRetirada ? "retirada" : "entrega");
  const [endereco, setEndereco] = useState("");
  const [pagamentoSelecionado, setPagamento] = useState(empresa.formasPagamento[0] ?? "");
  const [observacao, setObservacao] = useState("");
  const [telefone, setTelefone] = useState("");

  const [erro, setErro] = useState("");

  const recebimento = recebimentoSelecionado === "retirada" && empresa.permiteRetirada
    ? "retirada"
    : recebimentoSelecionado === "entrega" && empresa.permiteEntrega
      ? "entrega"
      : empresa.permiteRetirada ? "retirada" : "entrega";

  const pagamento = empresa.formasPagamento.includes(pagamentoSelecionado)
    ? pagamentoSelecionado
    : empresa.formasPagamento[0] ?? "";

  function formatarPreco(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  // GERAR MENSAGEM DO PEDIDO
  function enviarPedido() {
    setErro("");

    if (!funcionalidades.carrinho || !funcionalidades.pedidosWhatsApp || itens.length === 0) return;

    if (!empresa.permiteEntrega && !empresa.permiteRetirada) {
      setErro("Nenhuma modalidade de recebimento disponível.");
      return;
    }

    if (!pagamento || !empresa.formasPagamento.includes(pagamento)) {
      setErro("Nenhuma forma de pagamento disponível.");
      return;
    }

    if (!nome.trim()) {
      setErro("Informe seu nome.");
      return;
    }

    if (telefone.replace(/\D/g, "").length !== 11) {
      setErro("Informe um celular válido com DDD.");
      return;
    }

    if (recebimento === "entrega" && !endereco.trim()) {
      setErro("Informe o endereço de entrega.");
      return;
    }

    if (!/^\d{12,15}$/.test(empresa.whatsapp)) {
      setErro("WhatsApp da empresa não configurado.");
      return;
    }

    let subtotalCentavos = 0;
    let valoresPendentes = false;

    const listaProdutos = itens
      .map(({ produto, quantidade }) => {
        const precoInformado = pagamento === "Crediário"
          ? produto.precoCrediario
          : pagamento === "PIX" || pagamento === "Dinheiro" || !produto.formaPagamento
            ? produto.preco
            : undefined;

        const preco = typeof precoInformado === "number" && Number.isFinite(precoInformado) && precoInformado >= 0
          ? precoInformado
          : undefined;

        if (preco === undefined) {
          valoresPendentes = true;
        }

        const totalCentavos = Math.round((preco ?? 0) * 100) * quantidade;

        subtotalCentavos += totalCentavos;

        return [`> *${quantidade}x ${produto.nome}*`, `> *Código:* ${produto.codigo}`, ...(funcionalidades.exibirPrecos ? [preco !== undefined ? `> *Valor:* ${formatarPreco(totalCentavos / 100)}` : "> *Valor:* A consultar"] : [])].join("\n");
      })
      .join("\n\n");

    const separador = "----------------------------------------";

    const mensagem = [
      "--------- *NOVO PEDIDO* ---------",
      `_${empresa.nome}_`,
      "",
      "*PRODUTO (S):*",
      listaProdutos,
      separador,
      ...(funcionalidades.exibirPrecos ? [
        valoresPendentes
          ? "*Subtotal estimado: A confirmar*"
          : `*Subtotal estimado: ${formatarPreco(subtotalCentavos / 100)}*`,
        separador,
      ] : []),
      "",
      "*DADOS DO CLIENTE:*",
      `> *Nome:* ${nome.trim()}`,
      `> *Telefone:* ${telefone}`,
      `> *Forma de Pgto:* ${pagamento}`,
      "",
      "*ENTREGA OU RETIRADA*",
      `> *Recebimento:* ${recebimento === "entrega" ? "Entrega" : "Retirada na loja"}`,
      ...(recebimento === "entrega" ? [`> *Endereço:* ${endereco.trim()}`] : []),
      "",
      `*Observações:* ${observacao.trim() || "Nenhuma"}`,
      "",
      separador,
      "Aguardo a confirmação do pedido, valores e disponibilidade.",
    ].join("\n");

    const url = `https://wa.me/${empresa.whatsapp}?text=${encodeURIComponent(mensagem)}`;

    window.open(url, "_blank", "noopener,noreferrer");

    dialogRef.current?.close();
  }

  if (!funcionalidades.carrinho || !funcionalidades.pedidosWhatsApp) return null;

  return (
    <>
      {/* BOTÃO PRINCIPAL */}
      <button type="button" disabled={itens.length === 0} onClick={() => {
        setErro("");
        dialogRef.current?.showModal();
      }} className="btn-slide mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-4 text-sm font-medium disabled:opacity-50">
        <FaWhatsapp size={21} />
        Enviar pedido pelo WhatsApp
      </button>

      {/* POPUP DO PEDIDO */}
      <dialog ref={dialogRef} aria-labelledby="titulo-pedido" className="pedido-dialog fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-md overflow-y-auto rounded-2xl border-0 bg-white p-6 shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <h2 id="titulo-pedido" className="text-xl font-semibold">
            Dados do pedido
          </h2>

          <button type="button" aria-label="Fechar" onClick={() => dialogRef.current?.close()} className="rounded-full p-2 hover:bg-gray-100">
            <X size={22} />
          </button>
        </div>

        <p className="mt-2 text-sm text-gray-500">Informe seus dados para enviar o pedido.</p>

        <form
          className="mt-6 space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            enviarPedido();
          }}
        >
          {/* NOME */}
          <label className="block space-y-2">
            <span className="text-sm font-medium">Seu nome</span>

            <input type="text" required value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo" className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary" />
          </label>

          {/* TELEFONE */}
          <label className="block space-y-2">
            <span className="text-sm font-medium">Telefone</span>

            <input
              type="tel"
              required
              maxLength={15}
              value={telefone}
              onChange={(e) => {
                const numero = e.target.value.replace(/\D/g, "").slice(0, 11);

                const formatado = numero.replace(/^(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d{4})$/, "$1-$2");

                setTelefone(formatado);
              }}
              placeholder="(00) 00000-0000"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary"
            />
          </label>

          {/* RECEBIMENTO */}
          <div>
            <p className="mb-2 text-sm font-medium">Recebimento</p>

            <div className="flex gap-3">
              {empresa.permiteEntrega && (
                <button type="button" aria-pressed={recebimento === "entrega"} onClick={() => setRecebimento("entrega")} className={`flex flex-1 flex-col items-center gap-2 rounded-xl border p-4 text-sm transition-colors ${recebimento === "entrega" ? "border-primary bg-primary/5 text-primary" : "border-gray-200 text-gray-500"}`}>
                  <Truck size={24} strokeWidth={1.5} />
                  Entrega
                </button>
              )}

              {empresa.permiteRetirada && (
                <button type="button" aria-pressed={recebimento === "retirada"} onClick={() => setRecebimento("retirada")} className={`flex flex-1 flex-col items-center gap-2 rounded-xl border p-4 text-sm transition-colors ${recebimento === "retirada" ? "border-primary bg-primary/5 text-primary" : "border-gray-200 text-gray-500"}`}>
                  <Store size={24} strokeWidth={1.5} />
                  Retirada
                </button>
              )}
            </div>
          </div>

          {/* ENDEREÇO DE ENTREGA */}
          {recebimento === "entrega" && (
            <label className="block space-y-2">
              <span className="text-sm font-medium">Endereço de entrega</span>

              <textarea required rows={3} value={endereco} onChange={(e) => setEndereco(e.target.value)} placeholder="Rua, número, bairro e complemento" className="w-full resize-none rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-primary" />
            </label>
          )}

          {/* PAGAMENTO */}
          <label className="block space-y-2">
            <span className="text-sm font-medium">Forma de pagamento</span>

            <select value={pagamento} onChange={(e) => setPagamento(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary">
              {empresa.formasPagamento.length === 0 && <option value="">Nenhuma forma disponível</option>}
              {empresa.formasPagamento.map((forma) => (
                <option key={forma} value={forma}>
                  {forma}
                </option>
              ))}
            </select>
          </label>

          {/* OBSERVAÇÕES */}
          <label className="block space-y-2">
            <span className="text-sm font-medium">Observações</span>

            <textarea rows={3} value={observacao} onChange={(e) => setObservacao(e.target.value)} placeholder="Observação adicional?" className="w-full resize-none rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-primary" />
          </label>

          <p className="text-xs leading-relaxed text-gray-500">O pedido será encaminhado pelo WhatsApp. Os preços, frete e condições de pagamento serão confirmados pela empresa.</p>

          {erro && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {erro}
            </p>
          )}

          {/* ENVIAR */}
          <button type="submit" className="flex w-full items-center justify-center gap-3 rounded-xl bg-green-600 px-4 py-4 text-sm font-medium text-white transition-colors hover:bg-green-700">
            <FaWhatsapp size={21} />
            Enviar pelo WhatsApp
          </button>
        </form>
      </dialog>
    </>
  );
}

import { obterConfiguracaoComercial, quantidadeComUnidade, regrasQuantidade, totalLinhaCentavos } from "../../utils/regrasComerciais";
import { carrinhoTemProblemasAgora, itensAtuaisAgora, useValidacaoCarrinho } from "../../hooks/useValidacaoCarrinho";
import { useRef, useState } from "react";
import { X, Truck, Store, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { FaWhatsapp } from "react-icons/fa";

import { useCarrinhoStore } from "../../stores/carrinhoStore";
import { useEmpresaStore } from "../../stores/empresaStore";
import { useAuthStore, type Usuario } from "../../stores/authStore";
import { formatarEnderecoCliente } from "../../utils/formatarEnderecoCliente";

function clienteAutenticado(usuario: Usuario | null, isAuthenticated: boolean) {
  return isAuthenticated &&
    usuario?.perfil === "cliente" &&
    usuario.ativo !== false &&
    !usuario.primeiroAcesso
    ? usuario
    : null;
}

function enderecoSalvo(cliente: Usuario | null, selecionado: string) {
  if (selecionado === "outro") return undefined;
  const enderecos = cliente?.enderecos ?? [];
  return enderecos.find((item) => item.id === selecionado)
    ?? enderecos.find((item) => item.principal)
    ?? enderecos[0];
}

function obterClienteAtual() {
  const { usuario, isAuthenticated } = useAuthStore.getState();
  return clienteAutenticado(usuario, isAuthenticated);
}

export default function EnviarPedido() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const clientePedidoId = useRef<Usuario["id"] | null>(null);
  const navigate = useNavigate();
  const cliente = useAuthStore((state) => clienteAutenticado(state.usuario, state.isAuthenticated));
  const empresa = useEmpresaStore((state) => state.configuracoes);
  const itens = useCarrinhoStore((state) => state.itens);
  const { temProblemas } = useValidacaoCarrinho();
  const funcionalidades = empresa.funcionalidades;
  const comercial = obterConfiguracaoComercial(empresa.comercial);

  const [recebimentoSelecionado, setRecebimento] = useState<"retirada" | "entrega">(empresa.permiteRetirada ? "retirada" : "entrega");
  const [endereco, setEndereco] = useState("");
  const [enderecoSelecionado, setEnderecoSelecionado] = useState("");
  const [pagamentoSelecionado, setPagamento] = useState(empresa.formasPagamento[0] ?? "");
  const [observacao, setObservacao] = useState("");

  const [erro, setErro] = useState("");

  const recebimento = recebimentoSelecionado === "retirada" && empresa.permiteRetirada
    ? "retirada"
    : recebimentoSelecionado === "entrega" && empresa.permiteEntrega
      ? "entrega"
      : empresa.permiteRetirada ? "retirada" : "entrega";

  const enderecos = cliente?.enderecos ?? [];
  const enderecoEscolhido = enderecoSalvo(cliente, enderecoSelecionado);

  const pagamento = empresa.formasPagamento.includes(pagamentoSelecionado)
    ? pagamentoSelecionado
    : empresa.formasPagamento[0] ?? "";

  function formatarPreco(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function irParaLogin() {
    dialogRef.current?.close();
    navigate("/login", { state: { from: "/carrinho" } });
  }

  function abrirPedido() {
    setErro("");
    if (carrinhoTemProblemasAgora()) {
      setErro("Revise as quantidades e remova os produtos indisponíveis.");
      return;
    }
    const atual = obterClienteAtual();
    if (!atual) {
      irParaLogin();
      return;
    }

    if (clientePedidoId.current !== atual.id) {
      setEndereco("");
      setObservacao("");
    }
    clientePedidoId.current = atual.id;
    setEnderecoSelecionado("");
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }

  // GERAR MENSAGEM DO PEDIDO
  function enviarPedido() {
    setErro("");

    if (!funcionalidades.carrinho || !funcionalidades.pedidosWhatsApp || itens.length === 0) return;
    if (carrinhoTemProblemasAgora()) {
      setErro("O estoque mudou. Feche esta janela e revise o carrinho antes de enviar.");
      return;
    }

    // Confere novamente a sessão no momento de enviar, inclusive se
    // o cliente saiu da conta enquanto o formulário estava aberto.
    const clienteAtual = obterClienteAtual();
    if (!clienteAtual) {
      irParaLogin();
      return;
    }

    if (clientePedidoId.current !== clienteAtual.id) {
      setErro("A conta mudou. Feche e abra novamente os dados do pedido.");
      return;
    }

    if (!empresa.permiteEntrega && !empresa.permiteRetirada) {
      setErro("Nenhuma modalidade de recebimento disponível.");
      return;
    }

    if (!pagamento || !empresa.formasPagamento.includes(pagamento)) {
      setErro("Nenhuma forma de pagamento disponível.");
      return;
    }

    const nome = clienteAtual.nome.trim();
    const telefone = clienteAtual.telefone?.trim() || "Não cadastrado";
    const codigoA7 = clienteAtual.codigoA7?.trim();

    if (!nome) {
      setErro("Seu cadastro está sem nome. Entre em contato com a empresa para atualizá-lo.");
      return;
    }

    const salvo = enderecoSalvo(clienteAtual, enderecoSelecionado);
    const enderecoFinal = salvo ? formatarEnderecoCliente(salvo) : endereco.trim();

    if (recebimento === "entrega" && !enderecoFinal) {
      setErro("Informe o endereço de entrega.");
      return;
    }

    if (!/^\d{12,15}$/.test(empresa.whatsapp)) {
      setErro("WhatsApp da empresa não configurado.");
      return;
    }

    let subtotalCentavos = 0;
    let valoresPendentes = false;

    const itensAtuais = itensAtuaisAgora();
    const listaProdutos = itensAtuais
      .map(({ produto, quantidade }) => {
        const precoInformado = pagamento === "Crediário"
          ? produto.precoCrediario
          : pagamento === "PIX" || pagamento === "Dinheiro" || !produto.formaPagamento
            ? produto.preco
            : undefined;

        const preco = funcionalidades.exibirPrecos && !produto.precoSobConsulta && typeof precoInformado === "number" && Number.isFinite(precoInformado) && precoInformado >= 0
          ? precoInformado
          : undefined;

        if (preco === undefined) {
          valoresPendentes = true;
        }

        const totalCentavos = totalLinhaCentavos(preco ?? 0, quantidade);

        subtotalCentavos += totalCentavos;

        return [`> *${quantidadeComUnidade(produto, quantidade, comercial.exibirUnidade)}${comercial.exibirUnidade || regrasQuantidade(produto).minimo !== 1 || regrasQuantidade(produto).incremento !== 1 ? " · " : "x "}${produto.nome}*`, `> *Código:* ${produto.codigo}`, ...(funcionalidades.exibirPrecos ? [preco !== undefined ? `> *Valor:* ${formatarPreco(totalCentavos / 100)}` : "> *Valor:* A consultar"] : [])].join("\n");
      })
      .join("\n\n");

    const minimoCentavos = Math.round(comercial.valorMinimoPedido * 100);
    if (!valoresPendentes && subtotalCentavos < minimoCentavos) {
      setErro(`Pedido mínimo de ${formatarPreco(comercial.valorMinimoPedido)}. Adicione mais produtos antes de enviar.`);
      return;
    }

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
      ...(valoresPendentes && minimoCentavos > 0 ? ["Pedido mínimo sujeito à confirmação pela empresa."] : []),
      "",
      "*DADOS DO CLIENTE:*",
      `> *Nome:* ${nome}`,
      `> *Telefone:* ${telefone}`,
      ...(codigoA7 ? [`> *Código do cliente:* ${codigoA7}`] : []),
      `> *Forma de Pgto:* ${pagamento}`,
      "",
      "*ENTREGA OU RETIRADA*",
      `> *Recebimento:* ${recebimento === "entrega" ? "Entrega" : "Retirada na loja"}`,
      ...(recebimento === "entrega" ? [`> *Endereço:* ${enderecoFinal}`] : []),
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
      <button type="button" disabled={itens.length === 0 || temProblemas} onClick={abrirPedido} className="btn-slide mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-4 text-sm font-medium disabled:opacity-50">
        <FaWhatsapp size={21} />
        {cliente ? "Enviar pedido pelo WhatsApp" : "Entrar para enviar pedido"}
      </button>
      {!cliente && (
        <p className="mt-2 text-center text-xs text-gray-500">
          Entre na sua conta para enviar o pedido. Seu carrinho será mantido.
        </p>
      )}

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

        <p className="mt-2 text-sm text-gray-500">Confira os dados da sua conta e informe como deseja receber e pagar o pedido.</p>

        <form
          className="mt-6 space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            enviarPedido();
          }}
        >
          {/* DADOS DO CLIENTE — carregados da conta, sem edição */}
          {cliente ? (
            <section className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <UserRound size={20} strokeWidth={1.8} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-500">Dados da sua conta</p>
                  <p className="mt-1 break-words font-semibold">{cliente.nome}</p>
                  <p className="mt-1 text-sm text-gray-600">
                    {cliente.telefone?.trim() || "Telefone não cadastrado"}
                  </p>
                  {cliente.codigoA7 && (
                    <p className="mt-1 text-xs text-gray-500">Código A7: {cliente.codigoA7}</p>
                  )}
                </div>
              </div>
            </section>
          ) : (
            <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              Sua sessão foi encerrada. Entre novamente para enviar o pedido.
              <button type="button" onClick={irParaLogin} className="mt-2 block font-semibold underline">
                Entrar na minha conta
              </button>
            </div>
          )}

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
            <div className="space-y-3">
              {enderecos.length > 0 && (
                <label className="block space-y-2">
                  <span className="text-sm font-medium">Endereço de entrega</span>
                  <select value={enderecoEscolhido?.id ?? "outro"} onChange={(e) => setEnderecoSelecionado(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary">
                    {enderecos.map((item) => (
                      <option key={item.id} value={item.id}>{item.apelido}{item.principal ? " (Principal)" : ""}</option>
                    ))}
                    <option value="outro">Usar outro endereço neste pedido</option>
                  </select>
                </label>
              )}
              {enderecoEscolhido ? (
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm leading-relaxed text-gray-600">
                  {formatarEnderecoCliente(enderecoEscolhido)}
                </div>
              ) : (
                <label className="block space-y-2">
                  <span className="text-sm font-medium">{enderecos.length ? "Outro endereço" : "Endereço de entrega"}</span>
                  <textarea required rows={3} value={endereco} onChange={(e) => setEndereco(e.target.value)} placeholder="Rua, número, bairro, cidade e CEP" className="w-full resize-none rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-primary" />
                </label>
              )}
              <button type="button" onClick={() => { dialogRef.current?.close(); navigate("/minha-conta", { state: { de: "carrinho" } }); }} className="text-xs font-semibold text-primary hover:underline">
                Gerenciar meus endereços
              </button>
            </div>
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
          {temProblemas && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-600">O estoque mudou. Feche a janela e revise os itens.</p>}
          <button type="submit" disabled={!cliente || itens.length === 0 || temProblemas} className="flex w-full items-center justify-center gap-3 rounded-xl bg-green-600 px-4 py-4 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50">
            <FaWhatsapp size={21} />
            Enviar pelo WhatsApp
          </button>
        </form>
      </dialog>
    </>
  );
}

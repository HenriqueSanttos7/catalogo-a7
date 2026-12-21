import { useState } from "react";
import type { FormEvent } from "react";
import {
  UsersRound,
  UserRoundPlus,
  UserRoundCheck,
  UserRoundX,
  Search,
  Pencil,
  Power,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { useAuthStore, SENHA_CLIENTE_DEMO, type Cliente } from "../../stores/authStore";
import ModalConfirmacao from "../../components/ui/ModalConfirmacao";

const classeInput =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function formatarData(data?: string) {
  if (!data) return "—";
  const dia = new Date(data);
  return Number.isNaN(dia.getTime()) ? "—" : dia.toLocaleDateString("pt-BR");
}

function iniciais(nome: string) {
  return nome.trim().split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase();
}

function mascaraTelefone(valor: string) {
  const n = valor.replace(/\D/g, "").slice(0, 11);
  if (n.length <= 2) return n ? `(${n}` : "";
  if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
  const corte = n.length === 11 ? 7 : 6;
  return `(${n.slice(0, 2)}) ${n.slice(2, corte)}-${n.slice(corte)}`;
}

function mascaraCpf(valor: string) {
  return valor.replace(/\D/g, "").slice(0, 11)
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

function FormularioCliente({ cliente, onClose }: { cliente?: Cliente; onClose: () => void }) {
  const [nome, setNome] = useState(cliente?.nome ?? "");
  const [email, setEmail] = useState(cliente?.email ?? "");
  const [telefone, setTelefone] = useState(cliente?.telefone ?? "");
  const [cpf, setCpf] = useState(mascaraCpf(cliente?.cpf ?? ""));
  const [codigoA7, setCodigoA7] = useState(cliente?.codigoA7 ?? "");
  const [ativo, setAtivo] = useState(true);
  const cadastrarClienteAdmin = useAuthStore((state) => state.cadastrarClienteAdmin);
  const atualizarCliente = useAuthStore((state) => state.atualizarCliente);

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = { nome, email, telefone, cpf, codigoA7 };
    const resultado = cliente
      ? atualizarCliente(cliente.id, dados)
      : cadastrarClienteAdmin({ ...dados, ativo });
    if (!resultado.sucesso) {
      toast.error(resultado.mensagem);
      return;
    }
    toast.success(resultado.mensagem);
    onClose();
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{cliente ? "Editar cliente" : "Novo cliente"}</h2>
        <button type="button" onClick={onClose} aria-label="Fechar formulário" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
          <X size={20} />
        </button>
      </div>
      <form onSubmit={salvar} className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium">Nome completo</span>
            <input required value={nome} onChange={(e) => setNome(e.target.value)} className={classeInput} />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium">E-mail</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={classeInput} />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium">Telefone</span>
            <input type="tel" value={telefone} onChange={(e) => setTelefone(mascaraTelefone(e.target.value))} className={classeInput} />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium">CPF</span>
            <input inputMode="numeric" placeholder="000.000.000-00" value={cpf} onChange={(e) => setCpf(mascaraCpf(e.target.value))} className={classeInput} />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium">Código do cliente no A7 ERP</span>
            <input value={codigoA7} onChange={(e) => setCodigoA7(e.target.value)} placeholder="Ex.: 000123" className={classeInput} />
          </label>
          {!cliente && (
            <label className="space-y-2">
              <span className="text-sm font-medium">Situação</span>
              <select value={ativo ? "ativo" : "inativo"} onChange={(e) => setAtivo(e.target.value === "ativo")} className={classeInput}>
                <option value="ativo">Ativo</option>
                <option value="inativo">Inativo</option>
              </select>
            </label>
          )}
        </div>
        <p className="text-xs text-gray-500">Informe pelo menos um identificador de acesso: e-mail, CPF ou código A7. O código pode ficar em branco até a integração.</p>
        {!cliente && (
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
            <p className="font-semibold text-primary">Senha inicial de teste: {SENHA_CLIENTE_DEMO}</p>
            <p className="mt-1 text-gray-600">O cliente deverá criar uma nova senha no primeiro login. Utilize somente dados fictícios nesta versão local.</p>
          </div>
        )}
        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-4">
          <button type="button" onClick={onClose} className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium hover:bg-gray-50">
            Cancelar
          </button>
          <button type="submit" className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover">
            <Save size={18} />
            {cliente ? "Salvar alterações" : "Cadastrar cliente"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default function Clientes() {
  const clientes = useAuthStore((state) => state.clientes);
  const definirSituacaoCliente = useAuthStore((state) => state.definirSituacaoCliente);
  const [busca, setBusca] = useState("");
  const [situacao, setSituacao] = useState("todos");
  const [editando, setEditando] = useState<Cliente | null>(null);
  const [novo, setNovo] = useState(false);
  const [confirmacao, setConfirmacao] = useState<Cliente | null>(null);

  const ativos = clientes.filter((cliente) => cliente.ativo).length;
  const indicadores = [
    { nome: "Total de clientes", valor: clientes.length, icone: UsersRound, cor: "bg-primary/10 text-primary" },
    { nome: "Clientes ativos", valor: ativos, icone: UserRoundCheck, cor: "bg-green-50 text-green-700" },
    { nome: "Clientes inativos", valor: clientes.length - ativos, icone: UserRoundX, cor: "bg-red-50 text-red-600" },
  ];

  const termo = normalizar(busca.trim());
  const termoNumerico = busca.replace(/\D/g, "");

  const filtrados = clientes.filter((cliente) => {
    const correspondeBusca =
      normalizar(cliente.nome).includes(termo) ||
      normalizar(cliente.email).includes(termo) ||
      normalizar(cliente.codigoA7).includes(termo) ||
      (termoNumerico.length > 0 && /^[\d\s().+-]+$/.test(busca) &&
        (cliente.telefone.replace(/\D/g, "").includes(termoNumerico) || cliente.cpf.includes(termoNumerico)));
    const correspondeSituacao =
      situacao === "todos" ||
      (situacao === "ativo" && cliente.ativo) ||
      (situacao === "inativo" && !cliente.ativo);
    return correspondeBusca && correspondeSituacao;
  });

  function alterarSituacao(cliente: Cliente, ativo: boolean) {
    const resultado = definirSituacaoCliente(cliente.id, ativo);
    if (resultado.sucesso) toast.success(resultado.mensagem);
    else toast.error(resultado.mensagem);
    setConfirmacao(null);
  }

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Clientes</h1>
          <p className="mt-1 text-sm text-gray-500">Gerencie os clientes cadastrados no catálogo.</p>
        </div>
        <button type="button" onClick={() => { setEditando(null); setNovo(true); }} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover">
          <UserRoundPlus size={19} /> Novo cliente
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {indicadores.map(({ nome, valor, icone: Icone, cor }) => (
          <div key={nome} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className={`mb-3 inline-flex rounded-xl p-3 ${cor}`}>
              <Icone size={22} />
            </div>
            <p className="text-2xl font-bold">{valor}</p>
            <p className="mt-1 text-sm text-gray-500">{nome}</p>
          </div>
        ))}
      </div>

      {(novo || editando) && (
        <FormularioCliente key={editando?.id ?? "novo"} cliente={editando ?? undefined} onClose={() => { setNovo(false); setEditando(null); }} />
      )}

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap gap-3 border-b border-gray-100 p-4">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-gray-200 px-4 py-3">
            <Search size={18} className="shrink-0 text-gray-400" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar nome, e-mail, CPF, código A7..."
              aria-label="Buscar clientes"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <select aria-label="Filtrar situação" value={situacao} onChange={(e) => setSituacao(e.target.value)} className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm">
            <option value="todos">Todas as situações</option>
            <option value="ativo">Ativos</option>
            <option value="inativo">Inativos</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Cliente</th>
                <th className="px-5 py-4">Código A7 / CPF</th>
                <th className="px-5 py-4">Telefone</th>
                <th className="px-5 py-4">Cadastro</th>
                <th className="px-5 py-4">Situação</th>
                <th className="px-5 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtrados.map((cliente) => (
                <tr key={cliente.id} className="transition-colors hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                        {iniciais(cliente.nome)}
                      </div>
                      <div className="min-w-32">
                        <p className="font-semibold">{cliente.nome}</p>
                        <p className="mt-1 text-xs text-gray-500">{cliente.email || "Sem e-mail"}</p>
                        <p className="mt-1 text-xs text-gray-500">{({ catalogo: "Catálogo", manual: "Cadastro manual", a7: "A7 ERP" })[cliente.origem]}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                    <p className="font-medium">{cliente.codigoA7 || "—"}</p>
                    <p className="mt-1 text-xs text-gray-500">{mascaraCpf(cliente.cpf) || "—"}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-gray-600">{cliente.telefone || "—"}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-gray-500">{formatarData(cliente.criadoEm)}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-medium ${cliente.ativo ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {cliente.ativo ? "Ativo" : "Inativo"}
                    </span>
                    {cliente.primeiroAcesso && <p className="mt-2 whitespace-nowrap text-xs font-medium text-amber-700">Primeiro acesso pendente</p>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => { setNovo(false); setEditando(cliente); }} aria-label={`Editar ${cliente.nome}`} title="Editar cliente" className="rounded-lg p-2 text-gray-500 hover:bg-primary/10 hover:text-primary">
                        <Pencil size={18} />
                      </button>
                      <button type="button" onClick={() => cliente.ativo ? setConfirmacao(cliente) : alterarSituacao(cliente, true)} aria-label={`${cliente.ativo ? "Desativar" : "Ativar"} ${cliente.nome}`} title={cliente.ativo ? "Desativar cliente" : "Ativar cliente"} className={`rounded-lg p-2 ${cliente.ativo ? "text-gray-500 hover:bg-red-50 hover:text-red-600" : "text-green-600 hover:bg-green-50"}`}>
                        <Power size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtrados.length === 0 && (
          <div className="flex flex-col items-center px-4 py-16 text-center">
            <UsersRound size={40} strokeWidth={1.5} className="mb-4 text-gray-300" />
            <h3 className="font-semibold">{clientes.length === 0 ? "Nenhum cliente cadastrado" : "Nenhum cliente encontrado"}</h3>
            <p className="mt-1 text-sm text-gray-500">
              {clientes.length === 0 ? "Cadastre um cliente ou aguarde os novos cadastros do catálogo." : "Altere a busca ou os filtros."}
            </p>
          </div>
        )}

        <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
          Exibindo {filtrados.length} de {clientes.length} clientes
        </div>
      </section>

      <ModalConfirmacao
        aberto={confirmacao !== null}
        titulo="Desativar cliente?"
        descricao={`A conta de ${confirmacao?.nome ?? ""} ficará impedida de entrar no catálogo até ser reativada. Os dados serão mantidos.`}
        textoConfirmar="Desativar"
        onCancelar={() => setConfirmacao(null)}
        onConfirmar={() => { if (confirmacao) alterarSituacao(confirmacao, false); }}
      />
    </div>
  );
}

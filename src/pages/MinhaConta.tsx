import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { UserRound, MapPin, LockKeyhole, Heart, Package, LogOut, Plus, Pencil, Trash2, Star, ChevronRight, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore, type Usuario } from "../stores/authStore";
import { useFuncionalidades } from "../hooks/useFuncionalidades";
import ModalConfirmacao from "../components/ui/ModalConfirmacao";
import { UFS, type DadosEndereco, type EnderecoCliente } from "../types/EnderecoCliente";
import { formatarEnderecoCliente } from "../utils/formatarEnderecoCliente";

const input = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";
const botao = "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover";
const painel = "rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7";
const vazio: DadosEndereco = { apelido: "", cep: "", rua: "", numero: "", bairro: "", cidade: "", uf: "", complemento: "" };

type Aba = "dados" | "enderecos" | "senha" | "pedidos";
type Resultado = { sucesso: boolean; mensagem: string };

function avisar(resultado: Resultado) {
  if (resultado.sucesso) toast.success(resultado.mensagem);
  else toast.error(resultado.mensagem);
  return resultado.sucesso;
}

function MeusDados({ usuario }: { usuario: Usuario }) {
  const [nome, setNome] = useState(usuario.nome);
  const [email, setEmail] = useState(usuario.email);
  const [telefone, setTelefone] = useState(usuario.telefone ?? "");
  const atualizar = useAuthStore((state) => state.atualizarMinhaConta);

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    avisar(atualizar({ nome, email, telefone }));
  }

  return (
    <section className={painel}>
      <h2 className="text-xl font-semibold">Meus dados</h2>
      <p className="mt-1 text-sm text-gray-500">Mantenha seus dados de contato atualizados.</p>
      <form onSubmit={salvar} className="mt-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 sm:col-span-2">
            <span className="text-sm font-medium">Nome completo</span>
            <input className={input} autoComplete="name" required value={nome} onChange={(e) => setNome(e.target.value)} />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium">E-mail</span>
            <input className={input} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium">Telefone</span>
            <input className={input} type="tel" autoComplete="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium">CPF</span>
            <input className={input + " cursor-not-allowed !bg-gray-50 text-gray-500"} readOnly value={usuario.cpf?.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4") || "Não cadastrado"} />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium">Código do cliente A7</span>
            <input className={input + " cursor-not-allowed !bg-gray-50 text-gray-500"} readOnly value={usuario.codigoA7 || "Não vinculado"} />
          </label>
        </div>
        <p className="text-xs text-gray-500">Para alterar CPF ou código A7, entre em contato com a empresa.</p>
        <div className="flex justify-end border-t border-gray-100 pt-4">
          <button type="submit" className={botao}><Save size={18} /> Salvar alterações</button>
        </div>
      </form>
    </section>
  );
}

function FormularioEndereco({ endereco, fechar }: { endereco?: EnderecoCliente; fechar: () => void }) {
  const [dados, setDados] = useState<DadosEndereco>(endereco ? {
    apelido: endereco.apelido, cep: endereco.cep, rua: endereco.rua, numero: endereco.numero,
    bairro: endereco.bairro, cidade: endereco.cidade, uf: endereco.uf, complemento: endereco.complemento,
  } : vazio);
  const salvar = useAuthStore((state) => state.salvarMeuEndereco);

  function alterar(campo: keyof DadosEndereco, valor: string) {
    setDados((anterior) => ({ ...anterior, [campo]: valor }));
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (avisar(salvar(dados, endereco?.id))) fechar();
  }

  const campos: { chave: keyof DadosEndereco; titulo: string; placeholder?: string; opcional?: boolean; largo?: boolean }[] = [
    { chave: "apelido", titulo: "Identificação", placeholder: "Casa, trabalho..." },
    { chave: "cep", titulo: "CEP", placeholder: "00000-000" },
    { chave: "rua", titulo: "Rua / avenida", largo: true },
    { chave: "numero", titulo: "Número", placeholder: "123 ou S/N" },
    { chave: "bairro", titulo: "Bairro" },
    { chave: "cidade", titulo: "Cidade" },
    { chave: "uf", titulo: "Estado" },
    { chave: "complemento", titulo: "Complemento (opcional)", opcional: true, largo: true },
  ];

  return (
    <form onSubmit={enviar} className="mt-5 space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4 md:p-5">
      <h3 className="font-semibold">{endereco ? "Editar endereço" : "Novo endereço"}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {campos.map(({ chave, titulo, placeholder, opcional, largo }) => (
          <label key={chave} className={`space-y-2 ${largo ? "sm:col-span-2" : ""}`}>
            <span className="text-sm font-medium">{titulo}</span>
            {chave === "uf" ? (
              <select required className={input} value={dados.uf} onChange={(e) => alterar(chave, e.target.value)}>
                <option value="">Selecione</option>
                {UFS.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
              </select>
            ) : (
              <input className={input} required={!opcional} value={dados[chave]} placeholder={placeholder}
                inputMode={chave === "cep" ? "numeric" : "text"}
                onChange={(e) => alterar(chave, chave === "cep" ? e.target.value.replace(/\D/g, "").slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2") : e.target.value)} />
            )}
          </label>
        ))}
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={fechar} className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium">Cancelar</button>
        <button type="submit" className={botao}><Save size={17} /> Salvar endereço</button>
      </div>
    </form>
  );
}

function MeusEnderecos({ usuario }: { usuario: Usuario }) {
  const enderecos = usuario.enderecos ?? [];
  const [formulario, setFormulario] = useState<"novo" | EnderecoCliente | null>(null);
  const [excluir, setExcluir] = useState<EnderecoCliente | null>(null);
  const remover = useAuthStore((state) => state.removerMeuEndereco);
  const definirPrincipal = useAuthStore((state) => state.definirMeuEnderecoPrincipal);

  return (
    <section className={painel}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Meus endereços</h2>
          <p className="mt-1 text-sm text-gray-500">O endereço principal será sugerido nos pedidos.</p>
        </div>
        <button type="button" onClick={() => setFormulario("novo")} className={botao}><Plus size={18} /> Novo endereço</button>
      </div>
      {formulario && <FormularioEndereco key={formulario === "novo" ? "novo" : formulario.id} endereco={formulario === "novo" ? undefined : formulario} fechar={() => setFormulario(null)} />}
      <div className="mt-6 grid gap-3">
        {enderecos.length === 0 && !formulario && (
          <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-gray-500">
            <MapPin size={32} className="mx-auto mb-3 text-gray-400" />
            Nenhum endereço cadastrado.
          </div>
        )}
        {enderecos.map((endereco) => (
          <article key={endereco.id} className="rounded-xl border border-gray-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin size={18} className="text-primary" />
                <h3 className="font-semibold">{endereco.apelido}</h3>
                {endereco.principal && <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">Principal</span>}
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => setFormulario(endereco)} aria-label={`Editar ${endereco.apelido}`} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><Pencil size={17} /></button>
                <button type="button" onClick={() => setExcluir(endereco)} aria-label={`Excluir ${endereco.apelido}`} className="rounded-lg p-2 text-red-500 hover:bg-red-50"><Trash2 size={17} /></button>
              </div>
            </div>
            <p className="mt-2 break-words text-sm text-gray-600">{formatarEnderecoCliente(endereco)}</p>
            {!endereco.principal && <button type="button" onClick={() => avisar(definirPrincipal(endereco.id))} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"><Star size={15} /> Definir como principal</button>}
          </article>
        ))}
      </div>
      <ModalConfirmacao aberto={excluir !== null} titulo="Remover endereço?" descricao={`O endereço ${excluir?.apelido ?? ""} será removido da sua conta.`} textoConfirmar="Remover" onCancelar={() => setExcluir(null)} onConfirmar={() => { if (excluir) { avisar(remover(excluir.id)); setFormulario(null); } }} />
    </section>
  );
}

function MinhaSenha() {
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const alterar = useAuthStore((state) => state.alterarMinhaSenha);

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (avisar(alterar(atual, nova, confirmacao))) { setAtual(""); setNova(""); setConfirmacao(""); }
  }

  return (
    <section className={painel}>
      <h2 className="text-xl font-semibold">Alterar senha</h2>
      <p className="mt-1 text-sm text-gray-500">Confirme sua senha atual e escolha uma nova com pelo menos 8 caracteres.</p>
      <form onSubmit={salvar} className="mt-6 max-w-md space-y-4">
        <label className="block space-y-2"><span className="text-sm font-medium">Senha atual</span><input className={input} type="password" required autoComplete="current-password" value={atual} onChange={(e) => setAtual(e.target.value)} /></label>
        <label className="block space-y-2"><span className="text-sm font-medium">Nova senha</span><input className={input} type="password" required minLength={8} autoComplete="new-password" value={nova} onChange={(e) => setNova(e.target.value)} /></label>
        <label className="block space-y-2"><span className="text-sm font-medium">Confirmar nova senha</span><input className={input} type="password" required minLength={8} autoComplete="new-password" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} /></label>
        <button type="submit" className={botao}><LockKeyhole size={18} /> Alterar senha</button>
      </form>
    </section>
  );
}

function PainelConta({ usuario }: { usuario: Usuario }) {
  const location = useLocation();
  const veioDoCarrinho = (location.state as { de?: string } | null)?.de === "carrinho";
  const [aba, setAba] = useState<Aba>(veioDoCarrinho ? "enderecos" : "dados");
  const logout = useAuthStore((state) => state.logout);
  const funcionalidades = useFuncionalidades();
  const navigate = useNavigate();
  const abas = [
    { id: "dados", nome: "Meus dados", icone: UserRound },
    { id: "enderecos", nome: "Meus endereços", icone: MapPin },
    { id: "pedidos", nome: "Meus pedidos", icone: Package },
    { id: "senha", nome: "Alterar senha", icone: LockKeyhole },
  ] as const;

  function sair() {
    logout();
    toast.success("Você saiu da sua conta.");
    navigate("/", { replace: true });
  }

  return (
    <div className="pb-8">
      <div className="mb-6 flex items-center gap-2 text-xs text-gray-500"><Link to="/" className="hover:text-primary">Início</Link><ChevronRight size={14} /><span>Minha conta</span></div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Minha conta</h1>
        {veioDoCarrinho && <Link to="/carrinho" className="text-sm font-semibold text-primary hover:underline">Voltar ao carrinho</Link>}
      </div>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
          <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold text-white">{usuario.nome.charAt(0).toUpperCase()}</div>
            <div className="min-w-0"><p className="truncate font-semibold">{usuario.nome}</p><p className="truncate text-xs text-gray-500">{usuario.email || "Conta do cliente"}</p></div>
          </div>
          <nav aria-label="Minha conta" className="mt-3 grid grid-cols-2 gap-1 lg:grid-cols-1">
            {abas.map(({ id, nome, icone: Icone }) => (
              <button key={id} type="button" aria-current={aba === id ? "page" : undefined} onClick={() => setAba(id)} className={`flex items-center gap-2 rounded-xl px-3 py-3 text-left text-sm ${aba === id ? "bg-primary/10 font-semibold text-primary" : "text-gray-600 hover:bg-gray-50"}`}>
                <Icone size={19} className="shrink-0" /> {nome}
              </button>
            ))}
            {funcionalidades.favoritos && <Link to="/favoritos" className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm text-gray-600 hover:bg-gray-50"><Heart size={19} /> Meus favoritos</Link>}
            <button type="button" onClick={sair} className="flex items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-medium text-red-600 hover:bg-red-50"><LogOut size={19} /> Sair da conta</button>
          </nav>
        </aside>
        <div className="min-w-0">
          {aba === "dados" && <MeusDados key={JSON.stringify([usuario.id, usuario.nome, usuario.email, usuario.telefone])} usuario={usuario} />}
          {aba === "enderecos" && <MeusEnderecos usuario={usuario} />}
          {aba === "senha" && <MinhaSenha />}
          {aba === "pedidos" && <section className={painel}><h2 className="text-xl font-semibold">Meus pedidos</h2><div className="py-12 text-center"><Package size={44} className="mx-auto mb-4 text-gray-300" /><p className="font-medium">Histórico de pedidos ainda indisponível</p><p className="mt-2 text-sm text-gray-500">Os pedidos poderão ser acompanhados aqui após a integração com o A7 ERP.</p><Link to="/produtos" className={botao + " mt-6"}>Explorar catálogo</Link></div></section>}
        </div>
      </div>
    </div>
  );
}

export default function MinhaConta() {
  const usuario = useAuthStore((state) => state.usuario);
  const autenticado = useAuthStore((state) => state.isAuthenticated);
  if (!autenticado || usuario?.perfil !== "cliente" || usuario.ativo === false || usuario.primeiroAcesso) {
    return <Navigate to="/login" replace state={{ from: "/minha-conta" }} />;
  }
  return <PainelConta key={usuario.id} usuario={usuario} />;
}

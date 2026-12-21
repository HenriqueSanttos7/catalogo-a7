import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { useEmpresaStore } from "../stores/empresaStore";
import { useAuthStore, type TipoLoginCliente } from "../stores/authStore";

export default function Login() {
  const navigate = useNavigate();
  const empresa = useEmpresaStore((state) => state.configuracoes);
  const loginCliente = useAuthStore((state) => state.loginCliente);
  const location = useLocation();
  const [identificador, setIdentificador] = useState("");
  const [tipoLogin, setTipoLogin] = useState<TipoLoginCliente>("email");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const pendente = useAuthStore((state) => state.primeiroAcessoPendente);
  const concluirPrimeiroAcesso = useAuthStore((state) => state.concluirPrimeiroAcesso);
  const cancelarPrimeiroAcesso = useAuthStore((state) => state.cancelarPrimeiroAcesso);
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [lembrar, setLembrar] = useState(false);


  function finalizarLogin() {
    const origem = (location.state as { from?: string } | null)?.from;
    const destino = origem?.startsWith("/") && !origem.startsWith("//") &&
      !origem.startsWith("/admin") && origem !== "/login" && origem !== "/cadastro" ? origem : "/";
    navigate(destino, { replace: true });
  }

  function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!identificador.trim() || !senha) {
      toast.error("Preencha sua identificação e senha.");
      return;
    }

    const resultado = loginCliente(identificador, senha, lembrar, tipoLogin);
    if (!resultado.sucesso) {
      toast.error(resultado.mensagem);
      return;
    }
    if (resultado.trocarSenha) {
      setSenha("");
      setMostrarSenha(false);
      toast.info(resultado.mensagem);
      return;
    }
    toast.success(resultado.mensagem);
    finalizarLogin();
  }

  function salvarNovaSenha(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const resultado = concluirPrimeiroAcesso(novaSenha, confirmarSenha);
    if (!resultado.sucesso) {
      toast.error(resultado.mensagem);
      return;
    }
    toast.success(resultado.mensagem);
    finalizarLogin();
  }

  function cancelarTroca() {
    cancelarPrimeiroAcesso();
    setNovaSenha("");
    setConfirmarSenha("");
    setMostrarSenha(false);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#edf2f7] px-4 py-6 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[420px] w-[420px] rounded-full bg-[#38a3db]/15 blur-3xl" />

      <div className="relative mx-auto flex min-h-[calc(100vh-48px)] max-w-6xl items-center justify-center">
        <section className="grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_24px_70px_rgba(31,55,89,0.14)] lg:grid-cols-[0.92fr_1.08fr]">
          <aside className="relative hidden min-h-[610px] flex-col justify-between overflow-hidden bg-primary p-10 text-white lg:flex">
            <div className="absolute -right-24 top-20 h-72 w-72 rounded-full border-[48px] border-white/[0.06]" />
            <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border-[52px] border-white/[0.05]" />

            <Link
              to="/"
              aria-label={`Voltar para ${empresa.nome}`}
              className="relative z-10 flex items-center gap-3"
            >
              {empresa.logo && (
                <img
                  src={empresa.logo}
                  alt=""
                  className="h-11 w-11 rounded-xl bg-white p-1.5 object-contain"
                />
              )}
              <span className="text-xl font-bold">{empresa.nome}</span>
            </Link>

            <div className="relative z-10 max-w-sm">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-white/65">
                Área do cliente
              </p>
              <h1 className="text-4xl font-bold leading-[1.12]">
                Bem-vindo de volta.
              </h1>
              <p className="mt-5 max-w-xs text-base leading-7 text-white/70">
                Entre para acompanhar seus pedidos e aproveitar uma experiência
                mais prática.
              </p>
            </div>

            <p className="relative z-10 text-sm text-white/45">
              © {new Date().getFullYear()} {empresa.nome}
            </p>
          </aside>

          <div className="flex min-h-[610px] items-center bg-white px-6 py-8 sm:px-10 lg:px-16">
            <div className="w-full max-w-md mx-auto">
              <button
                type="button"
                onClick={() => pendente ? cancelarTroca() : navigate(-1)}
                className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-primary"
              >
                <ArrowLeft size={17} />
                Voltar
              </button>

              <div className="mb-9">
                <div className="mb-5 flex items-center gap-3 lg:hidden">
                  {empresa.logo && (
                    <img
                      src={empresa.logo}
                      alt=""
                      className="h-10 w-10 object-contain"
                    />
                  )}
                  <span className="font-bold text-primary">{empresa.nome}</span>
                </div>
                <h2 className="text-3xl font-bold tracking-tight text-[#26343d]">
                  {pendente ? "Crie sua nova senha" : "Acesse sua conta"}
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  {pendente ? `Olá, ${pendente.nome}. Para concluir o primeiro acesso, escolha uma senha pessoal.` : "Informe seus dados para continuar."}
                </p>
              </div>

              {pendente ? (
                <form onSubmit={salvarNovaSenha} className="space-y-5">
                  <div className="rounded-xl bg-primary/5 p-4 text-sm text-primary">
                    A troca da senha inicial é obrigatória antes de entrar no catálogo.
                  </div>
                  <div className="space-y-2 text-sm font-semibold text-[#26343d]">
                    <label htmlFor="nova-senha">Nova senha</label>
                    <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-[#f8fafc] px-4 focus-within:border-primary">
                      <LockKeyhole size={19} className="shrink-0 text-gray-400" />
                      <input id="nova-senha" required type={mostrarSenha ? "text" : "password"} autoComplete="new-password" minLength={8} placeholder="Mínimo de 8 caracteres" value={novaSenha} onChange={(event) => setNovaSenha(event.target.value)} className="min-w-0 flex-1 bg-transparent outline-none" />
                      <button type="button" onClick={() => setMostrarSenha(!mostrarSenha)} aria-label={mostrarSenha ? "Ocultar senhas" : "Mostrar senhas"} className="text-gray-400 hover:text-primary">
                        {mostrarSenha ? <EyeOff size={19} /> : <Eye size={19} />}
                      </button>
                    </div>
                  </div>
                  <label className="block space-y-2 text-sm font-semibold text-[#26343d]">
                    Confirmar nova senha
                    <input required type={mostrarSenha ? "text" : "password"} autoComplete="new-password" minLength={8} value={confirmarSenha} onChange={(event) => setConfirmarSenha(event.target.value)} placeholder="Repita a nova senha" className="h-12 w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-4 outline-none focus:border-primary" />
                  </label>
                  <button type="submit" className="btn-slide h-12 w-full rounded-xl text-sm font-semibold">
                    Alterar senha e entrar
                  </button>
                  <button type="button" onClick={cancelarTroca} className="w-full text-sm font-medium text-gray-500 hover:text-primary">Cancelar e voltar ao login</button>
                </form>
              ) : (
                <>
                  <form
                    onSubmit={entrar}
                    className="space-y-5"
                  >
                    <div>
                      <label htmlFor="tipo-login" className="mb-2 block text-sm font-semibold text-[#26343d]">Entrar com</label>
                      <select id="tipo-login" value={tipoLogin} onChange={(event) => { setTipoLogin(event.target.value as TipoLoginCliente); setIdentificador(""); }} className="mb-4 h-11 w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-4 text-sm outline-none focus:border-primary">
                        <option value="email">E-mail</option>
                        <option value="cpf">CPF</option>
                        <option value="codigoA7">Código do cliente (A7 ERP)</option>
                      </select>
                      <label htmlFor="identificador" className="mb-2 block text-sm font-semibold text-[#26343d]">
                        {tipoLogin === "email" ? "E-mail" : tipoLogin === "cpf" ? "CPF" : "Código do cliente"}
                      </label>
                      <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-[#f8fafc] px-4 transition focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
                        <UserRound size={19} className="shrink-0 text-gray-400" />
                        <input
                          required
                          id="identificador"
                          type={tipoLogin === "email" ? "email" : "text"}
                          inputMode={tipoLogin === "cpf" ? "numeric" : tipoLogin === "email" ? "email" : "text"}
                          autoComplete="username"
                          placeholder={tipoLogin === "email" ? "seu@email.com" : tipoLogin === "cpf" ? "000.000.000-00" : "Ex.: 000123"}
                          value={identificador}
                          onChange={(event) => setIdentificador(event.target.value)}
                          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="senha"
                        className="mb-2 block text-sm font-semibold text-[#26343d]"
                      >
                        Senha
                      </label>
                      <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-[#f8fafc] px-4 transition focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
                        <LockKeyhole
                          size={19}
                          className="shrink-0 text-gray-400"
                        />
                        <input
                          id="senha"
                          type={mostrarSenha ? "text" : "password"}
                          autoComplete="current-password"
                          placeholder="Digite sua senha"
                          value={senha}
                          onChange={(event) => setSenha(event.target.value)}
                          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
                        />
                        <button
                          type="button"
                          onClick={() => setMostrarSenha((valor) => !valor)}
                          aria-label={
                            mostrarSenha ? "Ocultar senha" : "Mostrar senha"
                          }
                          className="text-gray-400 transition-colors hover:text-primary"
                        >
                          {mostrarSenha ? <EyeOff size={19} /> : <Eye size={19} />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 text-sm">
                      <label className="flex cursor-pointer items-center gap-2 text-gray-600">
                        <input
                          type="checkbox"
                          checked={lembrar}
                          onChange={(event) => setLembrar(event.target.checked)}
                          className="h-4 w-4 accent-primary"
                        />
                        Lembrar-me
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          toast.info("Entre em contato para redefinir sua senha.")
                        }
                        className="font-semibold text-primary hover:underline"
                      >
                        Esqueceu a senha?
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="btn-slide h-12 w-full rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      Entrar
                    </button>
                  </form>

                  <p className="mt-7 text-center text-sm text-gray-500">
                    Ainda não tem uma conta?{" "}
                    <Link
                      to="/cadastro"
                      className="font-semibold text-primary hover:underline"
                    >
                      Criar conta
                    </Link>
                  </p>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

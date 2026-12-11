import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { useEmpresaStore } from "../stores/empresaStore";
import { useAuthStore } from "../stores/authStore";

export default function Login() {
  const navigate = useNavigate();
  const empresa = useEmpresaStore((state) => state.configuracoes);
  const loginCliente = useAuthStore((state) => state.loginCliente);
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [lembrar, setLembrar] = useState(false);
  const [loading, setLoading] = useState(false);

  function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim() || !senha.trim()) {
      toast.error("Preencha seu e-mail e senha.");
      return;
    }

    setLoading(true);

    window.setTimeout(() => {
      const resultado = loginCliente(email, senha, lembrar);
      setLoading(false);

      if (!resultado.sucesso) {
        toast.error(resultado.mensagem);
        return;
      }

      toast.success(resultado.mensagem);
      const origem = (location.state as { from?: string } | null)?.from;
      navigate(origem && origem !== "/login" ? origem : "/", { replace: true });
    }, 350);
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
                onClick={() => navigate(-1)}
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
                  Acesse sua conta
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Informe seus dados para continuar.
                </p>
              </div>

              <form
                onSubmit={entrar}
                className="space-y-5"
              >
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-[#26343d]"
                  >
                    E-mail
                  </label>
                  <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-[#f8fafc] px-4 transition focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
                    <Mail
                      size={19}
                      className="shrink-0 text-gray-400"
                    />
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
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
                  disabled={loading}
                  className="btn-slide h-12 w-full rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? "Entrando..." : "Entrar"}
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
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { useAuthStore } from "../../stores/authStore";
import { useEmpresaStore } from "../../stores/empresaStore";

export default function LoginAdmin() {
  const navigate = useNavigate();
  const empresa = useEmpresaStore((state) => state.configuracoes);
  const loginAdmin = useAuthStore((state) => state.loginAdmin);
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
      const resultado = loginAdmin(email, senha, lembrar);
      setLoading(false);

      if (!resultado.sucesso) {
        toast.error(resultado.mensagem);
        return;
      }

      toast.success(resultado.mensagem);
      navigate("/admin", { replace: true });
    }, 350);
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#e9eef6] px-4 py-8">
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-[#38a3db]/15 blur-3xl" />

      <section className="relative w-full max-w-md rounded-[28px] border border-white/80 bg-white p-6 shadow-[0_24px_70px_rgba(31,55,89,0.14)] sm:p-10">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-primary"
        >
          <ArrowLeft size={17} />
          Voltar ao catálogo
        </Link>

        <div className="mb-8 flex items-center gap-4">
          {empresa.logo ? (
            <img
              src={empresa.logo}
              alt=""
              className="h-12 w-12 rounded-xl border border-gray-100 object-contain p-1"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white">
              <ShieldCheck size={24} />
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Acesso administrativo
            </p>
            <p className="mt-1 text-sm text-gray-500">Painel de gestão</p>
          </div>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#26343d]">
          Entrar no painel
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Entre com seu usuário administrativo.
        </p>

        <p className="mt-4 rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
          {import.meta.env.DEV
            ? "Modo de desenvolvimento: use o e-mail de um usuário ativo e a senha de teste admin123. Não utilize senhas reais."
            : "O login administrativo será habilitado com a integração ao backend."}
        </p>

        <form
          onSubmit={entrar}
          className="mt-8 space-y-5"
        >
          <div>
            <label
              htmlFor="admin-email"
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
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="admin@catalogoa7.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-senha"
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
                id="admin-senha"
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
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                className="text-gray-400 transition-colors hover:text-primary"
              >
                {mostrarSenha ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={lembrar}
              onChange={(event) => setLembrar(event.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            Lembrar-me
          </label>

          <button
            type="submit"
            disabled={loading || !import.meta.env.DEV}
            className="btn-slide h-12 w-full rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Entrando..." : "Entrar no painel"}
          </button>
        </form>
      </section>
    </main>
  );
}

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { useEmpresaStore } from "../stores/empresaStore";
import { useAuthStore } from "../stores/authStore";

export default function Cadastro() {
  const navigate = useNavigate();
  const empresa = useEmpresaStore((state) => state.configuracoes);
  const cadastrarCliente = useAuthStore((state) => state.cadastrarCliente);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [aceitarTermos, setAceitarTermos] = useState(false);
  const [loading, setLoading] = useState(false);

  function aplicarMascaraTelefone(valor: string) {
    const numeros = valor.replace(/\D/g, "").slice(0, 11);

    if (numeros.length <= 2) return numeros.length ? `(${numeros}` : "";
    if (numeros.length <= 7)
      return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`;
  }

  function criarConta(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!nome.trim() || !email.trim() || !telefone.trim() || !senha.trim()) {
      toast.error("Preencha todos os campos.");
      return;
    }

    if (senha.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Informe um e-mail válido.");
      return;
    }

    if (telefone.replace(/\D/g, "").length < 10) {
      toast.error("Informe um telefone válido.");
      return;
    }

    if (senha !== confirmarSenha) {
      toast.error("As senhas não coincidem.");
      return;
    }

    if (!aceitarTermos) {
      toast.error("Aceite os termos para criar sua conta.");
      return;
    }

    setLoading(true);

    window.setTimeout(() => {
      const resultado = cadastrarCliente({ nome, email, telefone, senha });
      setLoading(false);

      if (!resultado.sucesso) {
        toast.error(resultado.mensagem);
        return;
      }

      toast.success(resultado.mensagem);
      navigate("/", { replace: true });
    }, 350);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#edf2f7] px-4 py-6 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[420px] w-[420px] rounded-full bg-[#38a3db]/15 blur-3xl" />

      <div className="relative mx-auto flex min-h-[calc(100vh-48px)] max-w-6xl items-center justify-center">
        <section className="grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_24px_70px_rgba(31,55,89,0.14)] lg:grid-cols-[0.92fr_1.08fr]">
          <aside className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-primary p-10 text-white lg:flex">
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
                Novo cadastro
              </p>
              <h1 className="text-4xl font-bold leading-[1.12]">
                Crie sua conta em poucos passos.
              </h1>
              <p className="mt-5 max-w-xs text-base leading-7 text-white/70">
                Cadastre-se para acompanhar pedidos e ter uma experiência mais
                prática.
              </p>
            </div>

            <p className="relative z-10 text-sm text-white/45">
              © {new Date().getFullYear()} {empresa.nome}
            </p>
          </aside>

          <div className="flex min-h-[680px] items-center bg-white px-6 py-8 sm:px-10 lg:px-16">
            <div className="mx-auto w-full max-w-md">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-primary"
              >
                <ArrowLeft size={17} />
                Voltar
              </button>

              <div className="mb-7">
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
                  Criar conta
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Preencha seus dados para se cadastrar.
                </p>
              </div>

              <form
                onSubmit={criarConta}
                className="space-y-4"
              >
                <CampoTexto
                  id="nome"
                  label="Nome completo"
                  tipo="text"
                  placeholder="Seu nome completo"
                  valor={nome}
                  aoAlterar={setNome}
                  autoComplete="name"
                  icone={<UserRound size={19} />}
                />

                <CampoTexto
                  id="email"
                  label="E-mail"
                  tipo="email"
                  placeholder="seu@email.com"
                  valor={email}
                  aoAlterar={setEmail}
                  autoComplete="email"
                  icone={<Mail size={19} />}
                />

                <CampoTexto
                  id="telefone"
                  label="Telefone"
                  tipo="tel"
                  placeholder="(92) 99999-9999"
                  valor={telefone}
                  aoAlterar={(valor) =>
                    setTelefone(aplicarMascaraTelefone(valor))
                  }
                  autoComplete="tel"
                  icone={<Phone size={19} />}
                />

                <CampoTexto
                  id="senha"
                  label="Senha"
                  tipo={mostrarSenha ? "text" : "password"}
                  placeholder="Mínimo de 6 caracteres"
                  valor={senha}
                  aoAlterar={setSenha}
                  autoComplete="new-password"
                  icone={<LockKeyhole size={19} />}
                  acaoDireita={
                    <button
                      type="button"
                      onClick={() => setMostrarSenha((valor) => !valor)}
                      aria-label={
                        mostrarSenha ? "Ocultar senhas" : "Mostrar senhas"
                      }
                      className="text-gray-400 transition-colors hover:text-primary"
                    >
                      {mostrarSenha ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  }
                />

                <CampoTexto
                  id="confirmar-senha"
                  label="Confirmar senha"
                  tipo={mostrarSenha ? "text" : "password"}
                  placeholder="Digite a senha novamente"
                  valor={confirmarSenha}
                  aoAlterar={setConfirmarSenha}
                  autoComplete="new-password"
                  icone={<LockKeyhole size={19} />}
                />

                <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={aceitarTermos}
                    onChange={(event) => setAceitarTermos(event.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-primary"
                  />
                  <span>
                    Li e aceito os termos de uso e a política de privacidade.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-slide h-12 w-full rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? "Criando conta..." : "Criar conta"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-gray-500">
                Já possui uma conta?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-primary hover:underline"
                >
                  Entrar
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

interface CampoTextoProps {
  id: string;
  label: string;
  tipo: "text" | "email" | "tel" | "password";
  placeholder: string;
  valor: string;
  aoAlterar: (valor: string) => void;
  autoComplete: string;
  icone: ReactNode;
  acaoDireita?: ReactNode;
}

function CampoTexto({
  id,
  label,
  tipo,
  placeholder,
  valor,
  aoAlterar,
  autoComplete,
  icone,
  acaoDireita,
}: CampoTextoProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-[#26343d]"
      >
        {label}
      </label>
      <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-[#f8fafc] px-4 transition focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10">
        <span className="shrink-0 text-gray-400">{icone}</span>
        <input
          id={id}
          type={tipo}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={valor}
          onChange={(event) => aoAlterar(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
        />
        {acaoDireita}
      </div>
    </div>
  );
}

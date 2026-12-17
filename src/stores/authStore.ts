import { create } from "zustand";
import { useUsuariosStore } from "./useUsuariosStore";
import { ADMIN_DEMO_EMAIL } from "../types/Usuario";

export type TipoConta = "cliente" | "admin";

export interface Usuario {
  id: number | string;
  nome: string;
  email: string;
  telefone?: string;
  perfil: TipoConta;
}

interface UsuarioCadastrado {
  usuario: Usuario;
  senha: string;
}

interface AuthState {
  usuario: Usuario | null;
  isAuthenticated: boolean;
  loginCliente: (email: string, senha: string, lembrar: boolean) => { sucesso: boolean; mensagem: string };
  cadastrarCliente: (dados: { nome: string; email: string; telefone: string; senha: string }) => { sucesso: boolean; mensagem: string };
  loginAdmin: (email: string, senha: string, lembrar: boolean) => { sucesso: boolean; mensagem: string };
  logout: () => void;
}

const USUARIOS_KEY = "catalogo-a7-usuarios";
const SESSAO_KEY = "catalogo-a7-sessao";

// Somente para testar o frontend com npm run dev.
export const SENHA_ADMIN_DEMO = "admin123";

function lerUsuarios(): UsuarioCadastrado[] {
  try {
    const dados = localStorage.getItem(USUARIOS_KEY);
    if (!dados) return [];
    const usuarios = JSON.parse(dados);
    return Array.isArray(usuarios)
      ? usuarios.filter((item): item is UsuarioCadastrado =>
          item?.usuario?.perfil === "cliente" &&
          typeof item.usuario.email === "string" &&
          typeof item.senha === "string"
        )
      : [];
  } catch {
    return [];
  }
}

function salvarUsuarios(usuarios: UsuarioCadastrado[]) {
  localStorage.setItem(USUARIOS_KEY, JSON.stringify(usuarios));
}

function lerSessao(): Usuario | null {
  try {
    const dados = localStorage.getItem(SESSAO_KEY) ?? sessionStorage.getItem(SESSAO_KEY);
    return dados ? (JSON.parse(dados) as Usuario) : null;
  } catch {
    return null;
  }
}

function salvarSessao(usuario: Usuario, lembrar: boolean) {
  localStorage.removeItem(SESSAO_KEY);
  sessionStorage.removeItem(SESSAO_KEY);

  const dados = JSON.stringify(usuario);
  if (lembrar) {
    localStorage.setItem(SESSAO_KEY, dados);
  } else {
    sessionStorage.setItem(SESSAO_KEY, dados);
  }
}

function limparSessao() {
  localStorage.removeItem(SESSAO_KEY);
  sessionStorage.removeItem(SESSAO_KEY);
}

function validarSessaoInicial(): Usuario | null {
  const sessao = lerSessao();
  if (!sessao) return null;
  if (sessao.perfil === "cliente") return sessao;

  if (import.meta.env.DEV && sessao.perfil === "admin") {
    const cadastrado = useUsuariosStore.getState().usuarios.find(
      (u) => u.id === sessao.id && u.ativo
    );
    if (cadastrado) {
      return { id: cadastrado.id, nome: cadastrado.nome, email: cadastrado.email, perfil: "admin" };
    }
  }
  limparSessao();
  return null;
}

const sessaoInicial = validarSessaoInicial();

export const useAuthStore = create<AuthState>((set) => ({
  usuario: sessaoInicial,
  isAuthenticated: Boolean(sessaoInicial),

  loginCliente: (email, senha, lembrar) => {
    const usuarioEncontrado = lerUsuarios().find(
      (item) => item.usuario.perfil === "cliente" && item.usuario.email.toLowerCase() === email.trim().toLowerCase() && item.senha === senha,
    );

    if (!usuarioEncontrado) {
      return { sucesso: false, mensagem: "E-mail ou senha inválidos." };
    }

    salvarSessao(usuarioEncontrado.usuario, lembrar);
    set({ usuario: usuarioEncontrado.usuario, isAuthenticated: true });
    return { sucesso: true, mensagem: "Login realizado com sucesso!" };
  },

  cadastrarCliente: ({ nome, email, telefone, senha }) => {
    const usuarios = lerUsuarios();
    const emailNormalizado = email.trim().toLowerCase();

    if (
      emailNormalizado === ADMIN_DEMO_EMAIL ||
      usuarios.some((item) => item.usuario.email.toLowerCase() === emailNormalizado)
    ) {
      return { sucesso: false, mensagem: "Este e-mail já está cadastrado." };
    }

    const novoUsuario: Usuario = {
      id: Date.now(),
      nome: nome.trim(),
      email: emailNormalizado,
      telefone,
      perfil: "cliente",
    };

    salvarUsuarios([...usuarios, { usuario: novoUsuario, senha }]);
    salvarSessao(novoUsuario, true);
    set({ usuario: novoUsuario, isAuthenticated: true });
    return { sucesso: true, mensagem: "Cadastro realizado com sucesso!" };
  },

  loginAdmin: (email, senha, lembrar) => {
    if (!import.meta.env.DEV) {
      return { sucesso: false, mensagem: "Acesso de demonstração disponível apenas em desenvolvimento." };
    }

    const cadastrado = useUsuariosStore.getState().usuarios.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!cadastrado || !cadastrado.ativo || senha !== SENHA_ADMIN_DEMO) {
      return { sucesso: false, mensagem: "Credenciais inválidas ou usuário inativo." };
    }

    const usuario: Usuario = {
      id: cadastrado.id,
      nome: cadastrado.nome,
      email: cadastrado.email,
      perfil: "admin",
    };

    salvarSessao(usuario, lembrar);
    set({ usuario, isAuthenticated: true });
    return { sucesso: true, mensagem: "Acesso administrativo de teste autorizado!" };
  },

  logout: () => {
    limparSessao();
    set({ usuario: null, isAuthenticated: false });
  },
}));

// Alterações no cadastro são refletidas na sessão ativa.
useUsuariosStore.subscribe((state) => {
  const sessao = useAuthStore.getState().usuario;
  if (sessao?.perfil !== "admin") return;

  const cadastrado = state.usuarios.find((u) => u.id === sessao.id && u.ativo);
  if (!cadastrado) {
    useAuthStore.getState().logout();
    return;
  }

  if (sessao.nome !== cadastrado.nome || sessao.email !== cadastrado.email) {
    const usuario: Usuario = { ...sessao, nome: cadastrado.nome, email: cadastrado.email };
    const lembrar = localStorage.getItem(SESSAO_KEY) !== null;
    salvarSessao(usuario, lembrar);
    useAuthStore.setState({ usuario });
  }
});

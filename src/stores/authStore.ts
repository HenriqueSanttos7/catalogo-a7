import { create } from "zustand";

export type PerfilUsuario = "cliente" | "admin";

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  telefone?: string;
  perfil: PerfilUsuario;
}

interface UsuarioCadastrado {
  usuario: Usuario;
  senha: string;
}

interface AuthState {
  usuario: Usuario | null;
  isAuthenticated: boolean;
  loginCliente: (
    email: string,
    senha: string,
    lembrar: boolean
  ) => { sucesso: boolean; mensagem: string };
  cadastrarCliente: (dados: {
    nome: string;
    email: string;
    telefone: string;
    senha: string;
  }) => { sucesso: boolean; mensagem: string };
  loginAdmin: (
    email: string,
    senha: string,
    lembrar: boolean
  ) => { sucesso: boolean; mensagem: string };
  logout: () => void;
}

const USUARIOS_KEY = "catalogo-a7-usuarios";
const SESSAO_KEY = "catalogo-a7-sessao";

const adminPadrao: UsuarioCadastrado = {
  usuario: {
    id: 1,
    nome: "Administrador",
    email: "admin@catalogoa7.com",
    perfil: "admin",
  },
  senha: "admin123",
};

function lerUsuarios(): UsuarioCadastrado[] {
  try {
    const dados = localStorage.getItem(USUARIOS_KEY);

    if (!dados) return [];

    const usuarios = JSON.parse(dados);

    return Array.isArray(usuarios) ? usuarios : [];
  } catch {
    return [];
  }
}

function salvarUsuarios(usuarios: UsuarioCadastrado[]) {
  localStorage.setItem(USUARIOS_KEY, JSON.stringify(usuarios));
}

function lerSessao(): Usuario | null {
  try {
    const dados =
      localStorage.getItem(SESSAO_KEY) ?? sessionStorage.getItem(SESSAO_KEY);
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

const sessaoInicial = lerSessao();

export const useAuthStore = create<AuthState>((set) => ({
  usuario: sessaoInicial,
  isAuthenticated: Boolean(sessaoInicial),

  loginCliente: (email, senha, lembrar) => {
    const usuarioEncontrado = lerUsuarios().find(
      (item) =>
        item.usuario.perfil === "cliente" &&
        item.usuario.email.toLowerCase() === email.trim().toLowerCase() &&
        item.senha === senha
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
      emailNormalizado === adminPadrao.usuario.email ||
      usuarios.some(
        (item) => item.usuario.email.toLowerCase() === emailNormalizado
      )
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
    if (
      email.trim().toLowerCase() !== adminPadrao.usuario.email ||
      senha !== adminPadrao.senha
    ) {
      return {
        sucesso: false,
        mensagem: "Credenciais administrativas inválidas.",
      };
    }

    salvarSessao(adminPadrao.usuario, lembrar);
    set({ usuario: adminPadrao.usuario, isAuthenticated: true });
    return { sucesso: true, mensagem: "Acesso administrativo autorizado!" };
  },

  logout: () => {
    limparSessao();
    set({ usuario: null, isAuthenticated: false });
  },
}));

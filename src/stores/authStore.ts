import { create } from "zustand";
import { useUsuariosStore } from "./useUsuariosStore";
import { usePermissoesStore } from "./usePermissoesStore";
import { ADMIN_DEMO_EMAIL } from "../types/Usuario";

export type TipoConta = "cliente" | "admin";

export interface Usuario {
  id: number | string;
  nome: string;
  email: string;
  telefone?: string;
  perfil: TipoConta;
  ativo?: boolean;
  criadoEm?: string;
}

// Cadastro exibido no painel, sem dados de autenticação.
export interface Cliente {
  id: Usuario["id"];
  nome: string;
  email: string;
  telefone: string;
  ativo: boolean;
  criadoEm?: string;
}

type DadosCliente = Pick<Cliente, "nome" | "email" | "telefone">;
type Resultado = { sucesso: boolean; mensagem: string };

interface UsuarioCadastrado {
  usuario: Usuario;
  senha: string;
}

interface AuthState {
  usuario: Usuario | null;
  isAuthenticated: boolean;
  clientes: Cliente[];
  atualizarCliente: (id: Cliente["id"], dados: DadosCliente) => Resultado;
  definirSituacaoCliente: (id: Cliente["id"], ativo: boolean) => Resultado;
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
          (typeof item.usuario.id === "number" || typeof item.usuario.id === "string") &&
          typeof item.usuario.nome === "string" &&
          typeof item.usuario.email === "string" &&
          typeof item.senha === "string"
        )
      : [];
  } catch {
    return [];
  }
}

function projetarClientes(registros: UsuarioCadastrado[]): Cliente[] {
  return registros.map(({ usuario }) => ({
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    telefone: usuario.telefone ?? "",
    ativo: usuario.ativo !== false,
    criadoEm: usuario.criadoEm,
  }));
}

function podeGerenciarClientes(sessao: Usuario | null, autenticado: boolean) {
  if (!import.meta.env.DEV || !autenticado || sessao?.perfil !== "admin") return false;
  const cadastrado = useUsuariosStore.getState().usuarios.find(
    (u) => u.id === sessao.id && u.ativo
  );
  return cadastrado
    ? usePermissoesStore.getState().temPermissao(cadastrado.perfil, "clientes")
    : false;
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
  if (sessao.perfil === "cliente") {
    const cadastrado = lerUsuarios().find(
      (item) => item.usuario.id === sessao.id && item.usuario.ativo !== false
    );
    if (cadastrado) return cadastrado.usuario;
    limparSessao();
    return null;
  }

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

export const useAuthStore = create<AuthState>((set, get) => ({
  usuario: sessaoInicial,
  isAuthenticated: Boolean(sessaoInicial),
  clientes: projetarClientes(lerUsuarios()),

  atualizarCliente: (id, dados) => {
    const { usuario, isAuthenticated } = get();
    if (!podeGerenciarClientes(usuario, isAuthenticated)) {
      return { sucesso: false, mensagem: "Você não possui permissão para gerenciar clientes." };
    }

    const registros = lerUsuarios();
    const cliente = registros.find((item) => item.usuario.id === id);
    if (!cliente) return { sucesso: false, mensagem: "Cliente não encontrado." };

    const nome = dados.nome.trim();
    const email = dados.email.trim().toLowerCase();
    const telefone = dados.telefone.trim();
    if (!nome || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^\d{10,11}$/.test(telefone.replace(/\D/g, ""))) {
      return { sucesso: false, mensagem: "Informe nome, e-mail e telefone válidos." };
    }

    if (email === ADMIN_DEMO_EMAIL || registros.some(
      (item) => item.usuario.id !== id && item.usuario.email.toLowerCase() === email
    )) {
      return { sucesso: false, mensagem: "Este e-mail já está cadastrado." };
    }

    const atualizados = registros.map((item) => item.usuario.id === id
      ? { ...item, usuario: { ...item.usuario, nome, email, telefone } }
      : item
    );
    try {
      salvarUsuarios(atualizados);
      set({ clientes: projetarClientes(atualizados) });
      return { sucesso: true, mensagem: "Cliente atualizado com sucesso!" };
    } catch {
      return { sucesso: false, mensagem: "Não foi possível salvar os dados." };
    }
  },

  definirSituacaoCliente: (id, ativo) => {
    const { usuario, isAuthenticated } = get();
    if (!podeGerenciarClientes(usuario, isAuthenticated)) {
      return { sucesso: false, mensagem: "Você não possui permissão para gerenciar clientes." };
    }

    const registros = lerUsuarios();
    if (!registros.some((item) => item.usuario.id === id)) {
      return { sucesso: false, mensagem: "Cliente não encontrado." };
    }

    const atualizados = registros.map((item) => item.usuario.id === id
      ? { ...item, usuario: { ...item.usuario, ativo } }
      : item
    );
    try {
      salvarUsuarios(atualizados);
      set({ clientes: projetarClientes(atualizados) });
      return {
        sucesso: true,
        mensagem: ativo ? "Cliente ativado." : "Cliente desativado.",
      };
    } catch {
      return { sucesso: false, mensagem: "Não foi possível atualizar a situação." };
    }
  },

  loginCliente: (email, senha, lembrar) => {
    const usuarioEncontrado = lerUsuarios().find(
      (item) => item.usuario.perfil === "cliente" && item.usuario.email.toLowerCase() === email.trim().toLowerCase() && item.senha === senha,
    );

    if (!usuarioEncontrado) {
      return { sucesso: false, mensagem: "E-mail ou senha inválidos." };
    }

    if (usuarioEncontrado.usuario.ativo === false) {
      return { sucesso: false, mensagem: "Esta conta está inativa." };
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
      id: crypto.randomUUID?.() ??
        Array.from(crypto.getRandomValues(new Uint8Array(16)),
          (byte) => byte.toString(16).padStart(2, "0")
        ).join(""),
      nome: nome.trim(),
      email: emailNormalizado,
      telefone,
      perfil: "cliente",
      ativo: true,
      criadoEm: new Date().toISOString(),
    };

    const atualizados = [...usuarios, { usuario: novoUsuario, senha }];
    try {
      salvarUsuarios(atualizados);
      salvarSessao(novoUsuario, true);
    } catch {
      return { sucesso: false, mensagem: "Não foi possível concluir o cadastro local." };
    }
    set({
      usuario: novoUsuario,
      isAuthenticated: true,
      clientes: projetarClientes(atualizados),
    });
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

// Sincroniza as contas entre abas do mesmo navegador e mesma origem.
// Não altera a sessão de outra conta que possa estar no localStorage.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (evento) => {
    if (evento.key !== USUARIOS_KEY && evento.key !== null) return;
    const registros = lerUsuarios();
    useAuthStore.setState({ clientes: projetarClientes(registros) });

    const sessao = useAuthStore.getState().usuario;
    if (sessao?.perfil !== "cliente") return;
    const cadastrado = registros.find(
      (item) => item.usuario.id === sessao.id && item.usuario.ativo !== false
    );
    for (const storage of [sessionStorage, localStorage]) {
      try {
        const dados = storage.getItem(SESSAO_KEY);
        if (!dados) continue;
        const conta = JSON.parse(dados) as Usuario;
        if (conta.perfil !== "cliente" || conta.id !== sessao.id) continue;
        if (!cadastrado) storage.removeItem(SESSAO_KEY);
        else storage.setItem(SESSAO_KEY, JSON.stringify(cadastrado.usuario));
      } catch {
        // Uma sessão inválida não impede a atualização do cadastro.
      }
    }
    useAuthStore.setState({
      usuario: cadastrado?.usuario ?? null,
      isAuthenticated: Boolean(cadastrado),
    });
  });
}

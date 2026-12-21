import { create } from "zustand";
import { useUsuariosStore } from "./useUsuariosStore";
import { usePermissoesStore } from "./usePermissoesStore";
import { ADMIN_DEMO_EMAIL } from "../types/Usuario";
import { UFS, type DadosEndereco, type EnderecoCliente } from "../types/EnderecoCliente";

export type TipoConta = "cliente" | "admin";

export interface Usuario {
  id: number | string;
  nome: string;
  email: string;
  telefone?: string;
  cpf?: string;
  codigoA7?: string;
  primeiroAcesso?: boolean;
  enderecos?: EnderecoCliente[];
  origem?: "catalogo" | "manual" | "a7";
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
  cpf: string;
  codigoA7: string;
  primeiroAcesso: boolean;
  origem: "catalogo" | "manual" | "a7";
  ativo: boolean;
  criadoEm?: string;
}

type DadosCliente = Pick<Cliente, "nome" | "email" | "telefone" | "cpf" | "codigoA7">;
export type TipoLoginCliente = "email" | "cpf" | "codigoA7";
type PrimeiroAcesso = { id: Usuario["id"]; nome: string; lembrar: boolean };
type Resultado = { sucesso: boolean; mensagem: string };

interface UsuarioCadastrado {
  usuario: Usuario;
  senha: string;
}

interface AuthState {
  usuario: Usuario | null;
  isAuthenticated: boolean;
  clientes: Cliente[];
  atualizarMinhaConta: (dados: Pick<DadosCliente, "nome" | "email" | "telefone">) => Resultado;
  alterarMinhaSenha: (atual: string, nova: string, confirmacao: string) => Resultado;
  salvarMeuEndereco: (dados: DadosEndereco, id?: string) => Resultado;
  removerMeuEndereco: (id: string) => Resultado;
  definirMeuEnderecoPrincipal: (id: string) => Resultado;
  primeiroAcessoPendente: PrimeiroAcesso | null;
  cadastrarClienteAdmin: (dados: DadosCliente & { ativo: boolean }) => Resultado;
  concluirPrimeiroAcesso: (novaSenha: string, confirmacao: string) => Resultado;
  cancelarPrimeiroAcesso: () => void;
  atualizarCliente: (id: Cliente["id"], dados: DadosCliente) => Resultado;
  definirSituacaoCliente: (id: Cliente["id"], ativo: boolean) => Resultado;
  loginCliente: (identificador: string, senha: string, lembrar: boolean, tipo?: TipoLoginCliente) => Resultado & { trocarSenha?: boolean };
  cadastrarCliente: (dados: { nome: string; email: string; telefone: string; senha: string }) => { sucesso: boolean; mensagem: string };
  loginAdmin: (email: string, senha: string, lembrar: boolean) => { sucesso: boolean; mensagem: string };
  logout: () => void;
}

const USUARIOS_KEY = "catalogo-a7-usuarios";
const SESSAO_KEY = "catalogo-a7-sessao";

// Somente para testar o frontend com npm run dev.
export const SENHA_ADMIN_DEMO = "admin123";
// Senha compartilhada APENAS na demonstração local; não usar em produção.
export const SENHA_CLIENTE_DEMO = "A7@12345";

function novoId() {
  return crypto.randomUUID?.() ??
    Array.from(crypto.getRandomValues(new Uint8Array(16)),
      (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function cpfValido(cpf: string) {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  for (let tamanho = 9; tamanho <= 10; tamanho++) {
    const soma = [...cpf.slice(0, tamanho)].reduce(
      (total, digito, i) => total + Number(digito) * (tamanho + 1 - i), 0);
    if ((soma * 10 % 11) % 10 !== Number(cpf[tamanho])) return false;
  }
  return true;
}

function normalizarCliente(dados: DadosCliente): DadosCliente {
  return {
    nome: dados.nome.trim(),
    email: dados.email.trim().toLowerCase(),
    telefone: dados.telefone.trim(),
    cpf: dados.cpf.replace(/\D/g, ""),
    codigoA7: dados.codigoA7.trim().toUpperCase(),
  };
}

function validarCliente(dados: DadosCliente, registros: UsuarioCadastrado[], id?: Usuario["id"]): string | null {
  const { nome, email, telefone, cpf, codigoA7 } = dados;
  if (!nome) return "Informe o nome do cliente.";
  if (!email && !cpf && !codigoA7) return "Informe ao menos um identificador: e-mail, CPF ou código A7.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Informe um e-mail válido.";
  if (telefone && !/^\d{10,11}$/.test(telefone.replace(/\D/g, ""))) return "Informe um telefone válido.";
  if (cpf && !cpfValido(cpf)) return "Informe um CPF válido.";
  if (codigoA7 && !/^[A-Z0-9-]+$/.test(codigoA7)) return "Código A7 inválido. Use letras, números ou hífen.";
  const outros = registros.filter((item) => item.usuario.id !== id);
  if (email && (email === ADMIN_DEMO_EMAIL || outros.some(({ usuario }) => usuario.email.toLowerCase() === email))) return "Este e-mail já está cadastrado.";
  if (cpf && outros.some(({ usuario }) => usuario.cpf === cpf)) return "Este CPF já está cadastrado.";
  if (codigoA7 && outros.some(({ usuario }) => usuario.codigoA7 === codigoA7)) return "Este código A7 já está cadastrado.";
  return null;
}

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
    cpf: usuario.cpf ?? "",
    codigoA7: usuario.codigoA7 ?? "",
    primeiroAcesso: usuario.primeiroAcesso === true,
    origem: usuario.origem ?? "catalogo",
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
      (item) => item.usuario.id === sessao.id && item.usuario.ativo !== false && !item.usuario.primeiroAcesso
    );
    if (cadastrado && (import.meta.env.DEV || !cadastrado.usuario.origem || cadastrado.usuario.origem === "catalogo")) return cadastrado.usuario;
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

// Sempre lê o registro atual, nunca aceita ID de cliente vindo do formulário.
function registroMinhaConta(sessao: Usuario | null, autenticado: boolean, registros: UsuarioCadastrado[]) {
  if (!autenticado || sessao?.perfil !== "cliente" || sessao.ativo === false || sessao.primeiroAcesso) return undefined;
  return registros.find(({ usuario }) => usuario.id === sessao.id && usuario.ativo !== false && !usuario.primeiroAcesso);
}

function atualizarCopiaDaSessao(usuario: Usuario) {
  // Mantém a escolha "lembrar-me" e não sobrescreve a sessão de outro cliente.
  for (const storage of [sessionStorage, localStorage]) {
    try {
      const atual = JSON.parse(storage.getItem(SESSAO_KEY) ?? "null") as Usuario | null;
      if (atual?.perfil === "cliente" && atual.id === usuario.id) {
        storage.setItem(SESSAO_KEY, JSON.stringify(usuario));
      }
    } catch {
      // O cadastro persistido é a fonte da sessão na próxima abertura.
    }
  }
}

function normalizarEndereco(dados: DadosEndereco): DadosEndereco {
  return {
    apelido: dados.apelido.trim(),
    cep: dados.cep.replace(/\D/g, ""),
    rua: dados.rua.trim(),
    numero: dados.numero.trim(),
    bairro: dados.bairro.trim(),
    cidade: dados.cidade.trim(),
    uf: dados.uf.trim().toUpperCase(),
    complemento: dados.complemento.trim(),
  };
}

function validarEndereco(dados: DadosEndereco) {
  if (!dados.apelido || !dados.rua || !dados.numero || !dados.bairro || !dados.cidade) return "Preencha os campos obrigatórios do endereço.";
  if (!/^\d{8}$/.test(dados.cep)) return "Informe um CEP com 8 dígitos.";
  if (!UFS.some((uf) => uf === dados.uf)) return "Selecione um estado válido.";
  return null;
}

const sessaoInicial = validarSessaoInicial();

export const useAuthStore = create<AuthState>((set, get) => {
  function salvarMinhaConta(registros: UsuarioCadastrado[], registro: UsuarioCadastrado, usuario: Usuario, mensagem: string, senha = registro.senha): Resultado {
    const atualizados = registros.map((item) => item.usuario.id === registro.usuario.id ? { usuario, senha } : item);
    try {
      salvarUsuarios(atualizados);
      atualizarCopiaDaSessao(usuario);
      set({ usuario, clientes: projetarClientes(atualizados) });
      return { sucesso: true, mensagem };
    } catch {
      return { sucesso: false, mensagem: "Não foi possível salvar os dados da sua conta." };
    }
  }

  return {
    usuario: sessaoInicial,
    isAuthenticated: Boolean(sessaoInicial),
    clientes: projetarClientes(lerUsuarios()),
    primeiroAcessoPendente: null,

    atualizarMinhaConta: (dados) => {
      const registros = lerUsuarios();
      const registro = registroMinhaConta(get().usuario, get().isAuthenticated, registros);
      if (!registro) return { sucesso: false, mensagem: "Entre na sua conta para continuar." };
      const campos = normalizarCliente({
        nome: dados.nome, email: dados.email, telefone: dados.telefone,
        cpf: registro.usuario.cpf ?? "", codigoA7: registro.usuario.codigoA7 ?? "",
      });
      const erro = validarCliente(campos, registros, registro.usuario.id);
      if (erro) return { sucesso: false, mensagem: erro };
      const usuario = { ...registro.usuario, nome: campos.nome, email: campos.email, telefone: campos.telefone };
      return salvarMinhaConta(registros, registro, usuario, "Dados atualizados com sucesso!");
    },

    alterarMinhaSenha: (atual, nova, confirmacao) => {
      const registros = lerUsuarios();
      const registro = registroMinhaConta(get().usuario, get().isAuthenticated, registros);
      if (!registro) return { sucesso: false, mensagem: "Entre na sua conta para continuar." };
      if (atual !== registro.senha) return { sucesso: false, mensagem: "Senha atual incorreta." };
      if (nova.length < 8 || !nova.trim()) return { sucesso: false, mensagem: "Use pelo menos 8 caracteres." };
      if (nova !== confirmacao) return { sucesso: false, mensagem: "As senhas não coincidem." };
      if (nova === atual || nova === SENHA_CLIENTE_DEMO) return { sucesso: false, mensagem: "Escolha uma senha diferente da atual e da senha inicial." };
      return salvarMinhaConta(registros, registro, registro.usuario, "Senha alterada com sucesso!", nova);
    },

    salvarMeuEndereco: (dados, id) => {
      const registros = lerUsuarios();
      const registro = registroMinhaConta(get().usuario, get().isAuthenticated, registros);
      if (!registro) return { sucesso: false, mensagem: "Entre na sua conta para continuar." };
      const campos = normalizarEndereco(dados);
      const erro = validarEndereco(campos);
      if (erro) return { sucesso: false, mensagem: erro };
      const enderecos = registro.usuario.enderecos ?? [];
      if (id && !enderecos.some((endereco) => endereco.id === id)) return { sucesso: false, mensagem: "Endereço não encontrado." };
      const atualizados = id
        ? enderecos.map((endereco) => endereco.id === id ? { ...endereco, ...campos } : endereco)
        : [...enderecos, { ...campos, id: novoId(), principal: enderecos.length === 0 }];
      return salvarMinhaConta(registros, registro, { ...registro.usuario, enderecos: atualizados }, "Endereço salvo!");
    },

    removerMeuEndereco: (id) => {
      const registros = lerUsuarios();
      const registro = registroMinhaConta(get().usuario, get().isAuthenticated, registros);
      if (!registro) return { sucesso: false, mensagem: "Entre na sua conta para continuar." };
      const enderecos = registro.usuario.enderecos ?? [];
      if (!enderecos.some((endereco) => endereco.id === id)) return { sucesso: false, mensagem: "Endereço não encontrado." };
      const restantes = enderecos.filter((endereco) => endereco.id !== id);
      const principal = restantes.find((endereco) => endereco.principal)?.id ?? restantes[0]?.id;
      return salvarMinhaConta(registros, registro, { ...registro.usuario, enderecos: restantes.map((endereco) => ({ ...endereco, principal: endereco.id === principal })) }, "Endereço removido.");
    },

    definirMeuEnderecoPrincipal: (id) => {
      const registros = lerUsuarios();
      const registro = registroMinhaConta(get().usuario, get().isAuthenticated, registros);
      if (!registro) return { sucesso: false, mensagem: "Entre na sua conta para continuar." };
      const enderecos = registro.usuario.enderecos ?? [];
      if (!enderecos.some((endereco) => endereco.id === id)) return { sucesso: false, mensagem: "Endereço não encontrado." };
      return salvarMinhaConta(registros, registro, { ...registro.usuario, enderecos: enderecos.map((endereco) => ({ ...endereco, principal: endereco.id === id })) }, "Endereço principal atualizado.");
    },

    cadastrarClienteAdmin: (dados) => {
      const { usuario, isAuthenticated } = get();
      if (!podeGerenciarClientes(usuario, isAuthenticated)) {
        return { sucesso: false, mensagem: "Você não possui permissão para gerenciar clientes." };
      }
      const registros = lerUsuarios();
      const campos = normalizarCliente(dados);
      const erro = validarCliente(campos, registros);
      if (erro) return { sucesso: false, mensagem: erro };
      const novoUsuario: Usuario = {
        ...campos,
        id: novoId(),
        perfil: "cliente",
        ativo: dados.ativo,
        criadoEm: new Date().toISOString(),
        origem: "manual",
        primeiroAcesso: true,
      };
      const atualizados = [...registros, { usuario: novoUsuario, senha: SENHA_CLIENTE_DEMO }];
      try {
        salvarUsuarios(atualizados);
        set({ clientes: projetarClientes(atualizados) });
        return { sucesso: true, mensagem: "Cliente cadastrado! A troca de senha será exigida no primeiro acesso." };
      } catch {
        return { sucesso: false, mensagem: "Não foi possível salvar o cliente." };
      }
    },

    concluirPrimeiroAcesso: (novaSenha, confirmacao) => {
      const pendente = get().primeiroAcessoPendente;
      if (!import.meta.env.DEV || !pendente) return { sucesso: false, mensagem: "Entre novamente para alterar sua senha." };
      if (novaSenha.length < 8 || !novaSenha.trim()) return { sucesso: false, mensagem: "Use pelo menos 8 caracteres na nova senha." };
      if (novaSenha !== confirmacao) return { sucesso: false, mensagem: "As senhas não coincidem." };
      if (novaSenha === SENHA_CLIENTE_DEMO) return { sucesso: false, mensagem: "Escolha uma senha diferente da inicial." };
      const registros = lerUsuarios();
      const registro = registros.find(({ usuario }) => usuario.id === pendente.id && usuario.ativo !== false && usuario.primeiroAcesso);
      if (!registro) {
        set({ primeiroAcessoPendente: null });
        return { sucesso: false, mensagem: "Conta indisponível. Faça login novamente." };
      }
      const usuario: Usuario = { ...registro.usuario, primeiroAcesso: false };
      const atualizados = registros.map((item) => item.usuario.id === usuario.id ? { usuario, senha: novaSenha } : item);
      try {
        salvarUsuarios(atualizados);
        set({ clientes: projetarClientes(atualizados), primeiroAcessoPendente: null });
        salvarSessao(usuario, pendente.lembrar);
        set({ usuario, isAuthenticated: true });
        return { sucesso: true, mensagem: "Senha alterada com sucesso!" };
      } catch {
        return { sucesso: false, mensagem: "Não foi possível concluir. Tente entrar novamente." };
      }
    },

    cancelarPrimeiroAcesso: () => set({ primeiroAcessoPendente: null }),

    atualizarCliente: (id, dados) => {
      const { usuario, isAuthenticated } = get();
      if (!podeGerenciarClientes(usuario, isAuthenticated)) {
        return { sucesso: false, mensagem: "Você não possui permissão para gerenciar clientes." };
      }

      const registros = lerUsuarios();
      const cliente = registros.find((item) => item.usuario.id === id);
      if (!cliente) return { sucesso: false, mensagem: "Cliente não encontrado." };

      const campos = normalizarCliente(dados);
      const erro = validarCliente(campos, registros, id);
      if (erro) return { sucesso: false, mensagem: erro };
      const atualizados = registros.map((item) => item.usuario.id === id
        ? { ...item, usuario: { ...item.usuario, ...campos } }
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

    loginCliente: (identificador, senha, lembrar, tipo = "email") => {
      set({ primeiroAcessoPendente: null });
      const valor = identificador.trim();
      const usuarioEncontrado = lerUsuarios().find(({ usuario }) => {
        if (!valor) return false;
        if (tipo === "cpf") return /^[\d.\s-]+$/.test(valor) && Boolean(usuario.cpf) && usuario.cpf === valor.replace(/\D/g, "");
        if (tipo === "codigoA7") return Boolean(usuario.codigoA7) && usuario.codigoA7 === valor.toUpperCase();
        return Boolean(usuario.email) && usuario.email.toLowerCase() === valor.toLowerCase();
      });

      if (!usuarioEncontrado || usuarioEncontrado.senha !== senha) {
        return { sucesso: false, mensagem: "Identificação ou senha inválida." };
      }
      if (usuarioEncontrado.usuario.ativo === false) {
        return { sucesso: false, mensagem: "Esta conta está inativa." };
      }
      if (!import.meta.env.DEV && (usuarioEncontrado.usuario.primeiroAcesso || usuarioEncontrado.usuario.origem === "manual" || usuarioEncontrado.usuario.origem === "a7")) {
        return { sucesso: false, mensagem: "Conta de teste disponível apenas em desenvolvimento." };
      }
      if (usuarioEncontrado.usuario.primeiroAcesso) {
        limparSessao();
        set({
          usuario: null,
          isAuthenticated: false,
          primeiroAcessoPendente: { id: usuarioEncontrado.usuario.id, nome: usuarioEncontrado.usuario.nome, lembrar },
        });
        return { sucesso: true, trocarSenha: true, mensagem: "Crie sua nova senha para continuar." };
      }

      try {
        salvarSessao(usuarioEncontrado.usuario, lembrar);
      } catch {
        return { sucesso: false, mensagem: "Não foi possível salvar a sessão." };
      }
      set({ usuario: usuarioEncontrado.usuario, isAuthenticated: true, primeiroAcessoPendente: null });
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
        id: novoId(),
        nome: nome.trim(),
        email: emailNormalizado,
        telefone,
        origem: "catalogo",
        primeiroAcesso: false,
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
        primeiroAcessoPendente: null,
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
      set({ usuario, isAuthenticated: true, primeiroAcessoPendente: null });
      return { sucesso: true, mensagem: "Acesso administrativo de teste autorizado!" };
    },

    logout: () => {
      limparSessao();
      set({ usuario: null, isAuthenticated: false, primeiroAcessoPendente: null });
    },
  };
});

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
      (item) => item.usuario.id === sessao.id && item.usuario.ativo !== false && !item.usuario.primeiroAcesso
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

import { useState } from "react";
import {
  UsersRound,
  UserRoundCheck,
  UserRoundX,
  ShieldCheck,
  Search,
  Plus,
  Pencil,
  Power,
} from "lucide-react";

import { toast } from "sonner";
import { useUsuariosStore } from "../../stores/useUsuariosStore";
import { ADMIN_DEMO_ID, perfisUsuario, type Usuario } from "../../types/Usuario";
import FormularioUsuario from "../../components/admin/FormularioUsuario";

export default function Usuarios() {
  const usuarios = useUsuariosStore((state) => state.usuarios);

  const alternarSituacao = useUsuariosStore((state) => state.alternarSituacao);

  const [busca, setBusca] = useState("");
  const [filtroSituacao, setFiltroSituacao] = useState("todos");
  const [filtroPerfil, setFiltroPerfil] = useState("todos");

  const [formAberto, setFormAberto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<Usuario>();

  const indicadores = [
    {
      titulo: "Total de usuários",
      valor: usuarios.length,
      icone: UsersRound,
      cor: "bg-blue-50 text-blue-600",
    },
    {
      titulo: "Usuários ativos",
      valor: usuarios.filter((u) => u.ativo).length,
      icone: UserRoundCheck,
      cor: "bg-green-50 text-green-600",
    },
    {
      titulo: "Usuários inativos",
      valor: usuarios.filter((u) => !u.ativo).length,
      icone: UserRoundX,
      cor: "bg-red-50 text-red-600",
    },
    {
      titulo: "Administradores",
      valor: usuarios.filter((u) => u.perfil === "administrador").length,
      icone: ShieldCheck,
      cor: "bg-purple-50 text-purple-600",
    },
  ];

  const usuariosFiltrados = usuarios.filter((usuario) => {
    const termo = busca.trim().toLowerCase();

    const correspondeBusca =
      usuario.nome.toLowerCase().includes(termo) ||
      usuario.email.toLowerCase().includes(termo);

    const correspondeSituacao =
      filtroSituacao === "todos" ||
      (filtroSituacao === "ativo" && usuario.ativo) ||
      (filtroSituacao === "inativo" && !usuario.ativo);

    const correspondePerfil =
      filtroPerfil === "todos" || usuario.perfil === filtroPerfil;

    return correspondeBusca && correspondeSituacao && correspondePerfil;
  });

  function novoUsuario() {
    setUsuarioEditando(undefined);
    setFormAberto(true);
  }

  function editarUsuario(usuario: Usuario) {
    if (usuario.id === ADMIN_DEMO_ID) return;
    setUsuarioEditando(usuario);
    setFormAberto(true);
  }

  function alterarSituacao(usuario: Usuario) {
    if (usuario.id === ADMIN_DEMO_ID) return;
    alternarSituacao(usuario.id);

    toast.success(usuario.ativo ? "Usuário desativado." : "Usuário ativado.");
  }

  function obterIniciais(nome: string) {
    return nome
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte[0])
      .join("")
      .toUpperCase();
  }

  return (
    <div className="space-y-6">
      {/* CABEÇALHO */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Usuários</h1>

          <p className="mt-1 text-sm text-gray-500">
            Gerencie os usuários e perfis administrativos.
          </p>
        </div>

        <button
          onClick={novoUsuario}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white transition hover:bg-primary-hover"
        >
          <Plus size={20} />
          Novo usuário
        </button>
      </div>

      {/* INDICADORES */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {indicadores.map((item) => {
          const Icone = item.icone;

          return (
            <div
              key={item.titulo}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className={`mb-3 inline-flex rounded-xl p-3 ${item.cor}`}>
                <Icone size={22} />
              </div>

              <p className="text-2xl font-bold">{item.valor}</p>

              <p className="mt-1 text-sm text-gray-500">{item.titulo}</p>
            </div>
          );
        })}
      </div>

      {/* FORMULÁRIO */}
      {formAberto && (
        <FormularioUsuario
          key={usuarioEditando?.id ?? "novo"}
          usuario={usuarioEditando}
          onClose={() => setFormAberto(false)}
        />
      )}

      {/* LISTAGEM */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* FILTROS */}
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 p-4">
          <div className="flex min-w-52 flex-1 items-center gap-3 rounded-xl border border-gray-200 px-4 py-3">
            <Search
              size={18}
              className="text-gray-400"
            />

            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome ou e-mail..."
              aria-label="Buscar usuários"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <select
            value={filtroPerfil}
            onChange={(e) => setFiltroPerfil(e.target.value)}
            aria-label="Filtrar por perfil"
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm"
          >
            <option value="todos">Todos os perfis</option>

            {Object.entries(perfisUsuario).map(([valor, texto]) => (
              <option
                key={valor}
                value={valor}
              >
                {texto}
              </option>
            ))}
          </select>

          <select
            value={filtroSituacao}
            onChange={(e) => setFiltroSituacao(e.target.value)}
            aria-label="Filtrar por situação"
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm"
          >
            <option value="todos">Todas as situações</option>
            <option value="ativo">Ativos</option>
            <option value="inativo">Inativos</option>
          </select>
        </div>

        {/* TABELA */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Usuário</th>
                <th className="px-5 py-4">Perfil</th>
                <th className="px-5 py-4">Situação</th>
                <th className="px-5 py-4">Cadastro</th>
                <th className="px-5 py-4 text-right">Ações</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {usuariosFiltrados.map((usuario) => (
                <tr
                  key={usuario.id}
                  className="transition-colors hover:bg-gray-50"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                        {obterIniciais(usuario.nome)}
                      </div>

                      <div>
                        <p className="font-semibold">{usuario.nome}</p>

                        <p className="text-xs text-gray-500">{usuario.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium">
                      {perfisUsuario[usuario.perfil]}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                        usuario.ativo
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {usuario.ativo ? "Ativo" : "Inativo"}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                    {new Date(usuario.criadoEm).toLocaleDateString("pt-BR")}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        disabled={usuario.id === ADMIN_DEMO_ID}
                        onClick={() => editarUsuario(usuario)}
                        title="Editar usuário"
                        aria-label={`Editar ${usuario.nome}`}
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-blue-50 hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        disabled={usuario.id === ADMIN_DEMO_ID}
                        onClick={() => alterarSituacao(usuario)}
                        title={usuario.ativo ? "Desativar" : "Ativar"}
                        aria-label={`${usuario.ativo ? "Desativar" : "Ativar"} ${usuario.nome}`}
                        className={`rounded-lg p-2 transition disabled:opacity-30 disabled:cursor-not-allowed ${
                          usuario.ativo
                            ? "text-gray-500 hover:bg-red-50 hover:text-red-600"
                            : "text-green-600 hover:bg-green-50"
                        }`}
                      >
                        <Power size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ESTADO VAZIO */}
        {usuariosFiltrados.length === 0 && (
          <div className="flex flex-col items-center px-4 py-16 text-center">
            <UsersRound
              size={40}
              strokeWidth={1.5}
              className="mb-4 text-gray-300"
            />

            <h3 className="font-semibold">Nenhum usuário encontrado</h3>

            <p className="mt-1 text-sm text-gray-500">
              Cadastre um usuário ou altere os filtros.
            </p>
          </div>
        )}

        {/* RODAPÉ */}
        <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
          Exibindo {usuariosFiltrados.length} de {usuarios.length} usuários
        </div>
      </section>
    </div>
  );
}

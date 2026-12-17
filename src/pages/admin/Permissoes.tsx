import {
  ShieldCheck,
  Shield,
  LockKeyhole,
  RotateCcw,
  Info,
} from "lucide-react";

import { toast } from "sonner";

import { perfisUsuario, type PerfilUsuario } from "../../types/Usuario";

import { permissoesDisponiveis } from "../../types/Permissao";
import { usePermissoesStore } from "../../stores/usePermissoesStore";

export default function Permissoes() {
  const permissoes = usePermissoesStore((state) => state.permissoes);

  const alternarPermissao = usePermissoesStore(
    (state) => state.alternarPermissao
  );

  const restaurarPadrao = usePermissoesStore((state) => state.restaurarPadrao);

  const perfis: PerfilUsuario[] = [
    "administrador",
    "gerente",
    "operador",
    "visualizador",
  ];

  const descricoes: Record<PerfilUsuario, string> = {
    administrador: "Acesso completo ao painel.",
    gerente: "Gerenciamento das operações do catálogo.",
    operador: "Manutenção de produtos e preços.",
    visualizador: "Acesso somente para consulta.",
  };

  function restaurarPerfil(perfil: PerfilUsuario) {
    restaurarPadrao(perfil);

    toast.success(`Permissões de ${perfisUsuario[perfil]} restauradas.`);
  }

  return (
    <div className="space-y-6">
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Perfis e permissões
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Configure os recursos disponíveis para cada perfil.
        </p>
      </div>

      {/* CARDS DOS PERFIS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {perfis.map((perfil) => (
          <div
            key={perfil}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-xl bg-primary/10 p-3 text-primary">
                {perfil === "administrador" ? (
                  <ShieldCheck size={24} />
                ) : (
                  <Shield size={24} />
                )}
              </div>

              {perfil !== "administrador" && (
                <button
                  onClick={() => restaurarPerfil(perfil)}
                  title="Restaurar permissões padrão"
                  aria-label={`Restaurar permissões de ${perfisUsuario[perfil]}`}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-primary"
                >
                  <RotateCcw size={18} />
                </button>
              )}
            </div>

            <h2 className="font-semibold">{perfisUsuario[perfil]}</h2>

            <p className="mt-1 text-xs text-gray-500">{descricoes[perfil]}</p>

            <div className="mt-4 flex items-center gap-2 text-sm">
              <span className="font-bold text-primary">
                {perfil === "administrador"
                  ? permissoesDisponiveis.length
                  : permissoes[perfil].length}
              </span>

              <span className="text-gray-500">permissões habilitadas</span>
            </div>
          </div>
        ))}
      </div>

      {/* TABELA DE PERMISSÕES */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-semibold">Permissões por perfil</h2>

          <p className="mt-1 text-sm text-gray-500">
            As alterações são salvas automaticamente.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4 text-left font-medium">
                  Funcionalidade
                </th>

                {perfis.map((perfil) => (
                  <th
                    key={perfil}
                    className="px-4 py-4 text-center font-medium"
                  >
                    {perfisUsuario[perfil]}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {permissoesDisponiveis.map((permissao) => (
                <tr
                  key={permissao.id}
                  className="transition-colors hover:bg-gray-50"
                >
                  <td className="px-5 py-4 font-medium">{permissao.nome}</td>

                  {perfis.map((perfil) => {
                    const bloqueado =
                      perfil === "administrador" ||
                      permissao.id === "usuarios" ||
                      permissao.id === "permissoes";

                    const marcado =
                      perfil === "administrador" ||
                      (!bloqueado && permissoes[perfil].includes(permissao.id));

                    return (
                      <td
                        key={perfil}
                        className="px-4 py-4 text-center"
                      >
                        <input
                          type="checkbox"
                          checked={marcado}
                          disabled={bloqueado}
                          onChange={() =>
                            alternarPermissao(perfil, permissao.id)
                          }
                          aria-label={`${permissao.nome} - ${perfisUsuario[perfil]}`}
                          className="h-5 w-5 cursor-pointer rounded accent-primary disabled:cursor-not-allowed disabled:opacity-50"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* AVISO */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-blue-800">
        <LockKeyhole
          size={20}
          className="mt-0.5 shrink-0"
        />

        <div>
          <p className="text-sm font-semibold">Proteção administrativa</p>

          <p className="mt-1 text-xs leading-relaxed">
            O perfil Administrador possui acesso completo. O gerenciamento de
            usuários e permissões é exclusivo desse perfil.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-500">
        <Info size={16} />
        Configurações armazenadas localmente.
      </div>
    </div>
  );
}

import { useAuthStore } from "../stores/authStore";
import { useUsuariosStore } from "../stores/useUsuariosStore";
import { usePermissoesStore } from "../stores/usePermissoesStore";
import type { Permissao } from "../types/Permissao";

export function useAcessoAdmin() {
  const sessao = useAuthStore((state) => state.usuario);
  const autenticado = useAuthStore((state) => state.isAuthenticated);
  const cadastro = useUsuariosStore((state) =>
    state.usuarios.find((u) => u.id === sessao?.id && u.ativo)
  );
  const permissoes = usePermissoesStore((state) => state.permissoes);

  const perfil = import.meta.env.DEV && autenticado && sessao?.perfil === "admin"
    ? cadastro?.perfil
    : undefined;

  function pode(permissao: Permissao): boolean {
    if (!perfil) return false;
    if (perfil === "administrador") return true;
    if (permissao === "usuarios" || permissao === "permissoes") return false;
    return permissoes[perfil]?.includes(permissao) ?? false;
  }

  return { perfil, pode, autorizado: perfil !== undefined };
}

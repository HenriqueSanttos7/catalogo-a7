import type { Usuario } from "../stores/authStore";

export function idClienteAutenticado(usuario: Usuario | null, autenticado: boolean) {
  return autenticado && usuario?.perfil === "cliente" && usuario.ativo !== false && !usuario.primeiroAcesso
    ? usuario.id
    : null;
}

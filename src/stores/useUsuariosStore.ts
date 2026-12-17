import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Usuario } from "../types/Usuario";

type NovoUsuario = Omit<Usuario, "id" | "criadoEm">;

interface UsuariosState {
  usuarios: Usuario[];

  adicionarUsuario: (dados: NovoUsuario) => void;

  atualizarUsuario: (id: string, dados: Partial<NovoUsuario>) => void;

  alternarSituacao: (id: string) => void;
}

export const useUsuariosStore = create<UsuariosState>()(
  persist(
    (set) => ({
      usuarios: [],

      adicionarUsuario: (dados) =>
        set((state) => ({
          usuarios: [
            ...state.usuarios,
            {
              ...dados,
              id: crypto.randomUUID(),
              criadoEm: new Date().toISOString(),
            },
          ],
        })),

      atualizarUsuario: (id, dados) =>
        set((state) => ({
          usuarios: state.usuarios.map((usuario) =>
            usuario.id === id ? { ...usuario, ...dados } : usuario
          ),
        })),

      alternarSituacao: (id) =>
        set((state) => ({
          usuarios: state.usuarios.map((usuario) =>
            usuario.id === id ? { ...usuario, ativo: !usuario.ativo } : usuario
          ),
        })),
    }),
    {
      name: "catalogo-a7-usuarios-admin",
    }
  )
);

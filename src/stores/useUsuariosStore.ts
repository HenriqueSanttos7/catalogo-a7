import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  adminDemo,
  ADMIN_DEMO_ID,
  ADMIN_DEMO_EMAIL,
  type Usuario,
} from "../types/Usuario";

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
      usuarios: [adminDemo],

      adicionarUsuario: (dados) =>
        set((state) => ({
          usuarios: [
            ...state.usuarios,
            {
              ...dados,
              id:
                crypto.randomUUID?.() ??
                Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
                  byte.toString(16).padStart(2, "0")
                ).join(""),
              criadoEm: new Date().toISOString(),
            },
          ],
        })),

      atualizarUsuario: (id, dados) =>
        set((state) => ({
          usuarios: state.usuarios.map((usuario) =>
            usuario.id === id && id !== ADMIN_DEMO_ID
              ? { ...usuario, ...dados }
              : usuario
          ),
        })),

      alternarSituacao: (id) =>
        set((state) => ({
          usuarios: state.usuarios.map((usuario) =>
            usuario.id === id && id !== ADMIN_DEMO_ID
              ? { ...usuario, ativo: !usuario.ativo }
              : usuario
          ),
        })),
    }),
    {
      name: "catalogo-a7-usuarios-admin",
      merge: (persistido, atual) => {
        const dados = persistido as Partial<UsuariosState> | undefined;
        const cadastrados = Array.isArray(dados?.usuarios)
          ? dados.usuarios.filter(
              (u) =>
                u &&
                typeof u.id === "string" &&
                typeof u.nome === "string" &&
                typeof u.email === "string" &&
                typeof u.ativo === "boolean" &&
                u.id !== ADMIN_DEMO_ID &&
                u.email.toLowerCase() !== ADMIN_DEMO_EMAIL
            )
          : [];
        return { ...atual, usuarios: [adminDemo, ...cadastrados] };
      },
    }
  )
);

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === "catalogo-a7-usuarios-admin") {
      void useUsuariosStore.persist.rehydrate();
    }
  });
}

import { useState } from "react";
import type { FormEvent } from "react";
import { X, Save } from "lucide-react";
import { toast } from "sonner";

import {
  perfisUsuario,
  type Usuario,
  type PerfilUsuario,
} from "../../types/Usuario";

import { useUsuariosStore } from "../../stores/useUsuariosStore";

interface Props {
  usuario?: Usuario;
  onClose: () => void;
}

export default function FormularioUsuario({ usuario, onClose }: Props) {
  const usuarios = useUsuariosStore((state) => state.usuarios);
  const adicionarUsuario = useUsuariosStore((state) => state.adicionarUsuario);
  const atualizarUsuario = useUsuariosStore((state) => state.atualizarUsuario);

  const [nome, setNome] = useState(usuario?.nome ?? "");
  const [email, setEmail] = useState(usuario?.email ?? "");
  const [perfil, setPerfil] = useState<PerfilUsuario>(
    usuario?.perfil ?? "operador"
  );
  const [ativo, setAtivo] = useState(usuario?.ativo ?? true);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!nome.trim() || !email.trim()) {
      toast.error("Preencha todos os campos obrigatórios.");
      return;
    }

    const emailNormalizado = email.trim().toLowerCase();

    const emailDuplicado = usuarios.some(
      (item) =>
        item.email.trim().toLowerCase() === emailNormalizado &&
        item.id !== usuario?.id
    );

    if (emailDuplicado) {
      toast.error("Este e-mail já está cadastrado.");
      return;
    }

    const dados = {
      nome: nome.trim(),
      email: emailNormalizado,
      perfil,
      ativo,
    };

    if (usuario) {
      atualizarUsuario(usuario.id, dados);
      toast.success("Usuário atualizado com sucesso!");
    } else {
      adicionarUsuario(dados);
      toast.success("Usuário cadastrado com sucesso!");
    }

    onClose();
  }

  const classeInput =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {usuario ? "Editar usuário" : "Novo usuário"}
        </h2>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar formulário"
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
        >
          <X size={20} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium">Nome completo</span>

            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className={classeInput}
              placeholder="Nome do usuário"
              required
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium">E-mail</span>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={classeInput}
              placeholder="usuario@empresa.com.br"
              required
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium">Perfil de acesso</span>

            <select
              value={perfil}
              onChange={(e) => setPerfil(e.target.value as PerfilUsuario)}
              className={classeInput}
            >
              {Object.entries(perfisUsuario).map(([valor, texto]) => (
                <option
                  key={valor}
                  value={valor}
                >
                  {texto}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium">Situação</span>

            <select
              value={ativo ? "ativo" : "inativo"}
              onChange={(e) => setAtivo(e.target.value === "ativo")}
              className={classeInput}
            >
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </select>
          </label>
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium hover:bg-gray-50"
          >
            Cancelar
          </button>

          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white transition hover:bg-primary-hover"
          >
            <Save size={18} />
            Salvar usuário
          </button>
        </div>
      </form>
    </section>
  );
}

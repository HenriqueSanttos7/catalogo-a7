import type { ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import { LockKeyhole } from "lucide-react";

import { useAcessoAdmin } from "../../hooks/useAcessoAdmin";
import { menusAdmin } from "../../config/menusAdmin";
import type { Permissao } from "../../types/Permissao";

interface Props {
  permissao: Permissao;
  children: ReactNode;
  inicio?: boolean;
}

export default function RotaPermissao({ permissao, children, inicio = false }: Props) {
  const { pode } = useAcessoAdmin();

  if (pode(permissao)) return <>{children}</>;

  const primeiraRota = menusAdmin.find((menu) => pode(menu.permissao));

  if (inicio && primeiraRota) {
    return <Navigate to={primeiraRota.rota} replace />;
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
      <LockKeyhole size={36} className="mx-auto mb-4 text-primary" />
      <h1 className="text-xl font-semibold">Acesso restrito</h1>
      <p className="mt-2 text-sm text-gray-500">
        Seu perfil não possui permissão para acessar esta funcionalidade.
      </p>
      <Link
        to={primeiraRota?.rota ?? "/"}
        className="mt-5 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white"
      >
        {primeiraRota ? "Voltar ao painel" : "Voltar ao catálogo"}
      </Link>
    </section>
  );
}

import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuthStore, type TipoConta } from "../../stores/authStore";
import { useAcessoAdmin } from "../../hooks/useAcessoAdmin";

interface RotaProtegidaProps {
  children: ReactNode;
  perfil: TipoConta;
  acessoInverso?: boolean;
  redirecionarPara?: string;
}

export default function RotaProtegida({
  children,
  perfil,
  acessoInverso = false,
  redirecionarPara,
}: RotaProtegidaProps) {
  const usuario = useAuthStore((state) => state.usuario);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { autorizado } = useAcessoAdmin();
  const location = useLocation();

  const acessoValido = perfil === "admin"
    ? autorizado
    : isAuthenticated && usuario?.perfil === "cliente";

  if (acessoInverso) {
    return acessoValido
      ? <Navigate to={redirecionarPara ?? (perfil === "admin" ? "/admin" : "/")} replace />
      : <>{children}</>;
  }

  if (!acessoValido) {
    const destino = redirecionarPara ?? (perfil === "admin" ? "/admin/login" : "/login");
    return <Navigate to={destino} replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

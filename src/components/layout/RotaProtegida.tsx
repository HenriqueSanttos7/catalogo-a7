import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuthStore, type PerfilUsuario } from "../../stores/authStore";

interface RotaProtegidaProps {
  children: ReactNode;
  perfil: PerfilUsuario;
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
  const location = useLocation();

  if (acessoInverso) {
    if (isAuthenticated) {
      const destino = redirecionarPara ?? (usuario?.perfil === "admin" ? "/admin" : "/");
      return <Navigate to={destino} replace />;
    }
    return <>{children}</>;
  }

  if (!isAuthenticated || usuario?.perfil !== perfil) {
    const destino = redirecionarPara ?? (perfil === "admin" ? "/admin/login" : "/login");
    return <Navigate to={destino} replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

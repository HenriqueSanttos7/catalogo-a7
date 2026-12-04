import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import { useFuncionalidades } from "../../hooks/useFuncionalidades";
import type { Empresa } from "../../types/Empresa";

interface RotaFuncionalidadeProps {
  funcionalidade: keyof Empresa["funcionalidades"];
  children: ReactNode;
}

export default function RotaFuncionalidade({ funcionalidade, children }: RotaFuncionalidadeProps) {
  const funcionalidades = useFuncionalidades();

  if (!funcionalidades[funcionalidade]) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

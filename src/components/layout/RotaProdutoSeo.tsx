import type { ReactNode } from "react";
import { Navigate, useLocation, useParams } from "react-router-dom";
import { useProdutos } from "../../hooks/useProdutos";
import { rotaProduto } from "../../utils/seoCatalogo";

export default function RotaProdutoSeo({ children }: { children: ReactNode }) {
  const { id } = useParams();
  const location = useLocation();
  const produtos = useProdutos();
  const produto = produtos.find((p) => String(p.id) === id);
  // O componente de detalhes já trata produtos inválidos ou ocultos.
  if (!produto) return <>{children}</>;

  const destino = rotaProduto(produto);
  if (location.pathname !== destino) {
    return (
      <Navigate
        replace
        to={{ pathname: destino, search: location.search, hash: location.hash }}
        state={location.state}
      />
    );
  }
  return <>{children}</>;
}

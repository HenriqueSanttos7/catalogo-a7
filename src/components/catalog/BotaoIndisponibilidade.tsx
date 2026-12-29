import { MessageCircle } from "lucide-react";
import { useEmpresaStore } from "../../stores/empresaStore";
import type { Produto } from "../../types/Produto";
import {
  linkConsultaEstoque,
  obterConfiguracaoEstoque,
} from "../../utils/politicaEstoque";
import { urlProdutoCompartilhamento } from "../../utils/seoCatalogo";

export default function BotaoIndisponibilidade({
  produto,
  compacto = false,
}: {
  produto: Produto;
  compacto?: boolean;
}) {
  const empresa = useEmpresaStore((s) => s.configuracoes);
  const config = obterConfiguracaoEstoque(empresa.estoque);
  const link = linkConsultaEstoque(
    produto,
    empresa,
    config,
    urlProdutoCompartilhamento(produto, empresa, window.location.origin)
  );
  const classe = `flex w-full items-center justify-center gap-2 rounded-lg border px-2 py-3 text-center font-medium ${compacto ? "text-xs md:text-sm" : "text-sm"}`;
  if (link) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className={`${classe} border-primary text-primary transition-colors hover:bg-primary/10`}
      >
        <MessageCircle
          size={18}
          className="shrink-0"
          aria-hidden="true"
        />
        {config.acaoIndisponivel === "orcamento"
          ? "Solicitar orçamento"
          : "Consultar disponibilidade"}
      </a>
    );
  }
  if (
    !empresa.funcionalidades.carrinho &&
    config.acaoIndisponivel === "bloquear"
  )
    return null;
  return (
    <button
      type="button"
      disabled
      className={`${classe} cursor-not-allowed border-gray-200 bg-gray-50 text-gray-500 opacity-70`}
    >
      Indisponível
    </button>
  );
}

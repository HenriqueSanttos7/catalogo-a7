import { useEmpresaStore } from "../../stores/empresaStore";
import { obterConfiguracaoEstoque, ordenarDisponibilidade } from "../../utils/politicaEstoque";
import CarrosselProdutos from "./CarrosselProdutos";

import { useVitrinesStore } from "../../stores/vitrinesStore";
import { useProdutos } from "../../hooks/useProdutos";
import { useFuncionalidades } from "../../hooks/useFuncionalidades";

export default function VitrinesHome() {
  const produtos = useProdutos();
  const estoque = useEmpresaStore((s) => s.configuracoes.estoque);
  const vitrines = useVitrinesStore((state) => state.vitrines);

  const funcionalidades = useFuncionalidades();

  const vitrinesAtivas = vitrines
    .filter((vitrine) => vitrine.ativo)
    .sort((a, b) => a.ordem - b.ordem);

  return (
    <div className="min-w-0 space-y-10 md:space-y-14">
      {vitrinesAtivas.map((vitrine) => {
        if (vitrine.tipo === "destaques" && !funcionalidades.destaques)
          return null;

        if (vitrine.tipo === "novidades" && !funcionalidades.novidades)
          return null;

        const produtosAutomaticos = vitrine.tipo === "personalizada"
          ? []
          : produtos.filter((produto) => {
              switch (vitrine.tipo) {
                case "destaques":
                  return produto.destaque;

                case "novidades":
                  return produto.novidade;

                case "promocoes":
                  return produto.promocaoSite === true;

                case "categoria":
                  return produto.categoria === vitrine.categoria;

                default:
                  return false;
              }
            });

        const produtosManuais = vitrine.produtosIds
          ?.map((id) => produtos.find((produto) => produto.id === id))
          .filter((produto): produto is (typeof produtos)[number] => produto !== undefined) || [];

        const produtosUnicos = vitrine.tipo === "personalizada"
          ? produtosManuais
          : [...produtosManuais, ...produtosAutomaticos].filter(
              (produto, indice, lista) =>
                lista.findIndex((item) => item.id === produto.id) === indice,
            );

        const selecionados = ordenarDisponibilidade(produtosUnicos, obterConfiguracaoEstoque(estoque)).slice(0, vitrine.limite);

        if (selecionados.length === 0) {
          return null;
        }

        return (
          <CarrosselProdutos
            key={vitrine.id}
            titulo={vitrine.titulo}
            subtitulo={vitrine.subtitulo}
            produtos={selecionados}
            link={vitrine.link}
          />
        );
      })}
    </div>
  );
}

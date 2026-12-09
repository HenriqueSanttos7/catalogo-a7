import CarrosselProdutos from "./CarrosselProdutos";

import { vitrines } from "../../mocks/vitrines";
import { useProdutos } from "../../hooks/useProdutos";
import { useFuncionalidades } from "../../hooks/useFuncionalidades";

export default function VitrinesHome() {
  const produtos = useProdutos();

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

        if (vitrine.tipo === "promocoes" && !funcionalidades.exibirPrecos)
          return null;

        const selecionados = produtos
          .filter((produto) => {
            switch (vitrine.tipo) {
              case "destaques":
                return produto.destaque;

              case "novidades":
                return produto.novidade;

              case "promocoes":
                return produto.promocaoSite === true;

              case "categoria":
                return produto.categoria === vitrine.categoria;

              case "personalizada":
                return vitrine.produtosIds?.includes(produto.id) ?? false;

              default:
                return false;
            }
          })
          .slice(0, vitrine.limite);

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

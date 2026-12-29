import { separarBlocos } from "../../utils/paginasInstitucionais";

export default function ConteudoInstitucional({ texto }: { texto: string }) {
  return (
    <div className="space-y-4 wrap-break-words">
      {separarBlocos(texto).map((bloco, index) =>
        bloco.tipo === "titulo" ? (
          <h2
            key={index}
            className="pt-3 text-xl font-semibold first:pt-0"
          >
            {bloco.texto}
          </h2>
        ) : (
          <p
            key={index}
            className="whitespace-pre-line text-sm leading-7 text-gray-600 sm:text-base"
          >
            {bloco.texto}
          </p>
        )
      )}
    </div>
  );
}

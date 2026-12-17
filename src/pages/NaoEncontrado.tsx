import { FileQuestion, House, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface Props {
  administrativo?: boolean;
}

export default function NaoEncontrado({ administrativo = false }: Props) {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
      {/* ÍCONE */}
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 text-primary">
        <FileQuestion
          size={48}
          strokeWidth={1.5}
        />
      </div>

      {/* CÓDIGO DO ERRO */}
      <span className="text-7xl font-bold tracking-tight text-primary sm:text-8xl">
        404
      </span>

      <h1 className="mt-4 text-2xl font-bold text-foreground md:text-3xl">
        Página não encontrada
      </h1>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-500 md:text-base">
        A página que você procura pode ter sido removida, alterada ou o endereço
        está incorreto.
      </p>

      {/* BOTÕES */}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to={administrativo ? "/admin" : "/"}
          className="btn-slide flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-medium"
        >
          <House size={18} />

          {administrativo ? "Voltar ao painel" : "Voltar ao início"}
        </Link>

        {!administrativo && (
          <Link
            to="/produtos"
            className="flex items-center justify-center gap-2 rounded-xl border border-primary px-6 py-3 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
          >
            Ver produtos
            <ArrowRight size={18} />
          </Link>
        )}
      </div>
    </section>
  );
}

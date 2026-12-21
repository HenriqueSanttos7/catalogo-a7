import { Link, Navigate } from "react-router-dom";
import { Heart, ChevronRight, ArrowRight } from "lucide-react";
import { useState } from "react";
import ModalConfirmacao from "../components/ui/ModalConfirmacao";
import { useFavoritosStore } from "../stores/favoritosStore";
import { useProdutos } from "../hooks/useProdutos";
import ProdutoCard from "../components/catalog/ProdutoCard";
import { useAuthStore } from "../stores/authStore";
import { idClienteAutenticado } from "../utils/clienteAutenticado";

export default function Favoritos() {
  const id = useAuthStore((state) => idClienteAutenticado(state.usuario, state.isAuthenticated));
  if (id === null) return <Navigate to="/login" replace state={{ from: "/favoritos" }} />;
  return <ListaFavoritos key={JSON.stringify(id)} />;
}

function ListaFavoritos() {
  const favoritos = useFavoritosStore((state) => state.favoritos);
  const produtos = useProdutos();
  const [confirmarLimpeza, setConfirmarLimpeza] = useState(false);
  const limparFavoritos = useFavoritosStore((state) => state.limparFavoritos);
  const produtosFavoritos = produtos.filter((produto) =>
    favoritos.includes(produto.id)
  );

  return (
    <section className="pb-8">
      {/* CAMINHO DE NAVEGAÇÃO */}
      <div className="mb-6 flex items-center gap-2 text-xs text-gray-500">
        <Link
          to="/"
          className="hover:text-primary"
        >
          Início
        </Link>

        <ChevronRight size={14} />

        <span>Meus favoritos</span>
      </div>

      {/* TÍTULO */}
      <div className="flex items-center gap-3">
        <Heart
          size={30}
          strokeWidth={1.5}
          className="text-primary"
        />

        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          Meus favoritos
        </h1>
      </div>

      <p className="mt-2 text-sm text-gray-500">
        Seus produtos preferidos reunidos em um só lugar.
      </p>

      {produtosFavoritos.length > 0 ? (
        <>
          {/* CONTROLES */}
          <div className="my-6 flex items-center justify-between gap-3">
            <p className="text-sm text-gray-500">
              {produtosFavoritos.length} produto(s) salvo(s)
            </p>

            <button
              type="button"
              onClick={() => setConfirmarLimpeza(true)}
              className="text-sm text-red-500 hover:underline"
            >
              Limpar favoritos
            </button>
          </div>

          <ModalConfirmacao
            aberto={confirmarLimpeza}
            titulo="Limpar favoritos?"
            descricao="Todos os produtos serão removidos da sua lista de favoritos."
            textoConfirmar="Sim, limpar"
            onCancelar={() => setConfirmarLimpeza(false)}
            onConfirmar={limparFavoritos}
          />

          {/* GRADE DE PRODUTOS */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5">
            {produtosFavoritos.map((produto) => (
              <ProdutoCard
                key={produto.id}
                produto={produto}
              />
            ))}
          </div>
        </>
      ) : (
        /* LISTA VAZIA */
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-20 text-center">
          <div className="rounded-full bg-gray-50 p-6">
            <Heart
              size={48}
              strokeWidth={1}
              className="text-gray-300"
            />
          </div>

          <h2 className="mt-6 text-xl font-semibold">Sua lista está vazia</h2>

          <p className="mt-2 max-w-sm text-sm text-gray-500">
            Toque no coração dos produtos que você gosta para encontrá-los
            facilmente depois.
          </p>

          <Link
            to="/produtos"
            className="btn-slide mt-6 inline-flex items-center gap-3 rounded-xl px-6 py-3 text-sm font-medium"
          >
            Explorar produtos
            <ArrowRight size={18} />
          </Link>
        </div>
      )}
    </section>
  );
}

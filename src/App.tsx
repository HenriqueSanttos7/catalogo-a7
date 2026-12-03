import { Routes, Route, useParams } from "react-router-dom";
import { Toaster } from "sonner"; //animações notificacao

import MainLayout from "./layouts/MainLayout";
import HeroBanner from "./components/catalog/HeroBanner";
import Categorias from "./components/catalog/Categorias";

import ProdutosDestaque from "./components/catalog/ProdutosDestaque";
import ProdutoDetalhes from "./pages/ProdutoDetalhes";
import Produtos from "./pages/Produtos";

import TodasCategorias from "./pages/TodasCategorias";
import Carrinho from "./pages/Carrinho";
import Favoritos from "./pages/Favoritos";

import ScrollReveal from "./components/ui/ScrollReveal";
import ScrollToTop from "./components/layout/ScrollToTop";

function Home() {
  return (
    <>
      <HeroBanner />

      <ScrollReveal>
        <Categorias />
      </ScrollReveal>

      <ScrollReveal delay={100}>
        <ProdutosDestaque />
      </ScrollReveal>
    </>
  );
}

function RotaProduto() {
  const { id } = useParams();

  return <ProdutoDetalhes key={id} />;
}

function RotaCategoria() {
  const { slug } = useParams();

  return <Produtos key={slug} />;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        duration={3000}
        offset={24}
        mobileOffset={{ bottom: 110 }}
        toastOptions={{
          style: {
            width: "360px",
            maxWidth: "calc(100vw - 32px)",
          },
        }}
      />

      <MainLayout>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/produto/:id" element={<RotaProduto />} />

          <Route path="/produtos" element={<Produtos key="todos" />} />

          <Route path="/categoria/:slug" element={<RotaCategoria />} />

          <Route path="/categorias" element={<TodasCategorias />} />

          <Route path="/novidades" element={<Produtos key="novidades" modo="novidades" />} />

          <Route path="/destaques" element={<Produtos key="destaques" modo="destaques" />} />

          <Route path="/carrinho" element={<Carrinho />} />

          <Route path="/favoritos" element={<Favoritos />} />
        </Routes>
      </MainLayout>
    </>
  );
}

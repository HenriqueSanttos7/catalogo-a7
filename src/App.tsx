import { Routes, Route, useParams } from "react-router-dom";
import { Toaster } from "sonner"; //animações notificacao

import MainLayout from "./layouts/MainLayout";
import HeroBanner from "./components/catalog/HeroBanner";
import Categorias from "./components/catalog/Categorias";
import VitrinesHome from "./components/catalog/VitrinesHome";

import ProdutoDetalhes from "./pages/ProdutoDetalhes";
import Produtos from "./pages/Produtos";
import ProdutosAdmin from "./pages/admin/ProdutosAdmin";

import { useFuncionalidades } from "./hooks/useFuncionalidades";
import RotaFuncionalidade from "./components/layout/RotaFuncionalidade";

import TodasCategorias from "./pages/TodasCategorias";
import Carrinho from "./pages/Carrinho";
import Favoritos from "./pages/Favoritos";

import ScrollReveal from "./components/ui/ScrollReveal";
import ScrollToTop from "./components/layout/ScrollToTop";

import AdminLayout from "./layouts/AdminLayout";
import Configuracoes from "./pages/admin/Configuracoes";
import Banners from "./pages/admin/Banners";
import CategoriasAdmin from "./pages/admin/CategoriasAdmin";
import VisaoGeral from "./pages/admin/VisaoGeral";

import { useLocation } from "react-router-dom";

function Home() {
  const funcionalidades = useFuncionalidades();

  return (
    <>
      <HeroBanner />

      <ScrollReveal>
        <Categorias />
      </ScrollReveal>

      {funcionalidades.destaques && (
        <ScrollReveal>
          <VitrinesHome />
        </ScrollReveal>
      )}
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
  const { pathname } = useLocation();

  const rotaAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  if (rotaAdmin) {
    return (
      <>
        <ScrollToTop />

        <Toaster
          position="bottom-right"
          richColors
          closeButton
          duration={3000}
        />

        <Routes>
          <Route
            path="/admin"
            element={<AdminLayout />}
          >
            <Route
              index
              element={<VisaoGeral />}
            />

            <Route
              index
              element={<Configuracoes key="geral" />}
            />

            <Route
              path="empresa"
              element={
                <Configuracoes
                  key="empresa"
                  secao="empresa"
                />
              }
            />

            <Route
              path="aparencia"
              element={
                <Configuracoes
                  key="aparencia"
                  secao="aparencia"
                />
              }
            />

            <Route
              path="banners"
              element={<Banners />}
            />

            <Route
              path="categorias"
              element={<CategoriasAdmin />}
            />

            <Route
              path="produtos"
              element={<ProdutosAdmin />}
            />

            <Route
              path="funcionalidades"
              element={
                <Configuracoes
                  key="funcionalidades"
                  secao="funcionalidades"
                />
              }
            />

            <Route
              path="pagamentos"
              element={
                <Configuracoes
                  key="pagamentos"
                  secao="pagamentos"
                />
              }
            />

            <Route
              path="entrega"
              element={
                <Configuracoes
                  key="entrega"
                  secao="entrega"
                />
              }
            />

            <Route
              path="contatos"
              element={
                <Configuracoes
                  key="contatos"
                  secao="contatos"
                />
              }
            />
          </Route>
        </Routes>
      </>
    );
  }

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
          <Route
            path="/"
            element={<Home />}
          />

          <Route
            path="/produto/:id"
            element={<RotaProduto />}
          />

          <Route
            path="/produtos"
            element={<Produtos key="todos" />}
          />

          <Route
            path="/categoria/:slug"
            element={<RotaCategoria />}
          />

          <Route
            path="/categorias"
            element={<TodasCategorias />}
          />

          <Route
            path="/novidades"
            element={
              <RotaFuncionalidade funcionalidade="novidades">
                <Produtos
                  key="novidades"
                  modo="novidades"
                />
              </RotaFuncionalidade>
            }
          />

          <Route
            path="/destaques"
            element={
              <RotaFuncionalidade funcionalidade="destaques">
                <Produtos
                  key="destaques"
                  modo="destaques"
                />
              </RotaFuncionalidade>
            }
          />

          <Route
            path="/carrinho"
            element={
              <RotaFuncionalidade funcionalidade="carrinho">
                <Carrinho />
              </RotaFuncionalidade>
            }
          />

          <Route
            path="/favoritos"
            element={
              <RotaFuncionalidade funcionalidade="favoritos">
                <Favoritos />
              </RotaFuncionalidade>
            }
          />
        </Routes>
      </MainLayout>
    </>
  );
}

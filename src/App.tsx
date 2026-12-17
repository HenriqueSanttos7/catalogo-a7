import { lazy, Suspense } from "react";
import { Routes, Route, useParams } from "react-router-dom";
import { Toaster } from "sonner";

const MainLayout = lazy(() => import("./layouts/MainLayout"));
const Home = lazy(() => import("./pages/Home"));
const ProdutoDetalhes = lazy(() => import("./pages/ProdutoDetalhes"));
const Produtos = lazy(() => import("./pages/Produtos"));
const ProdutosAdmin = lazy(() => import("./pages/admin/ProdutosAdmin"));
const TodasCategorias = lazy(() => import("./pages/TodasCategorias"));
const Carrinho = lazy(() => import("./pages/Carrinho"));
const Favoritos = lazy(() => import("./pages/Favoritos"));
const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const Configuracoes = lazy(() => import("./pages/admin/Configuracoes"));
const Banners = lazy(() => import("./pages/admin/Banners"));
const CategoriasAdmin = lazy(() => import("./pages/admin/CategoriasAdmin"));
const VisaoGeral = lazy(() => import("./pages/admin/VisaoGeral"));
const VitrinesAdmin = lazy(() => import("./pages/admin/VitrinesAdmin"));
const Login = lazy(() => import("./pages/Login"));
const Cadastro = lazy(() => import("./pages/Cadastro"));
const LoginAdmin = lazy(() => import("./pages/admin/LoginAdmin"));
const Usuarios = lazy(() => import("./pages/admin/Usuarios"));
const Permissoes = lazy(() => import("./pages/admin/Permissoes"));

import RotaFuncionalidade from "./components/layout/RotaFuncionalidade";
import RotaProtegida from "./components/layout/RotaProtegida";
import ScrollToTop from "./components/layout/ScrollToTop";

function CarregandoPagina() {
  return (
    <div
      role="status"
      className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-gray-500"
    >
      <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
      Carregando...
    </div>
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

      <Suspense fallback={<CarregandoPagina />}>
        <Routes>
          <Route
            path="/login"
            element={
              <RotaProtegida
                perfil="cliente"
                acessoInverso
              >
                <Login />
              </RotaProtegida>
            }
          />

          <Route
            path="/cadastro"
            element={
              <RotaProtegida
                perfil="cliente"
                acessoInverso
              >
                <Cadastro />
              </RotaProtegida>
            }
          />

          <Route
            path="/admin/login"
            element={
              <RotaProtegida
                perfil="admin"
                acessoInverso
              >
                <LoginAdmin />
              </RotaProtegida>
            }
          />

          <Route
            path="/admin/*"
            element={
              <RotaProtegida
                perfil="admin"
                redirecionarPara="/admin/login"
              >
                <AdminLayout />
              </RotaProtegida>
            }
          >
            <Route
              index
              element={<VisaoGeral />}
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
              path="vitrines"
              element={<VitrinesAdmin />}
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
              path="usuarios"
              element={<Usuarios />}
            />
            <Route
              path="permissoes"
              element={<Permissoes />}
            />
          </Route>

          <Route
            path="*"
            element={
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
            }
          />
        </Routes>
      </Suspense>
    </>
  );
}

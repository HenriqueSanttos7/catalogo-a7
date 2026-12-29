import { lazy, Suspense } from "react";
import { Routes, Route, useParams } from "react-router-dom";
import { Toaster } from "sonner";
import SkeletonScreen from "./components/ui/SkeletonScreen";
import SeoCatalogo from "./components/layout/SeoCatalogo";
import RotaProdutoSeo from "./components/layout/RotaProdutoSeo";
import RotaFuncionalidade from "./components/layout/RotaFuncionalidade";
import RotaProtegida from "./components/layout/RotaProtegida";
import RotaPermissao from "./components/layout/RotaPermissao";
import ScrollToTop from "./components/layout/ScrollToTop";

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
const NaoEncontrado = lazy(() => import("./pages/NaoEncontrado"));
const Clientes = lazy(() => import("./pages/admin/Clientes"));
const MinhaConta = lazy(() => import("./pages/MinhaConta"));
const PaginaInstitucional = lazy(() => import("./pages/PaginaInstitucional"));
const HistoricoAtividades = lazy(
  () => import("./pages/admin/HistoricoAtividades")
);
const SeoAdmin = lazy(() => import("./pages/admin/SeoAdmin"));
const EstoqueAdmin = lazy(() => import("./pages/admin/EstoqueAdmin"));
const ComercialAdmin = lazy(() => import("./pages/admin/ComercialAdmin"));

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
      <SeoCatalogo />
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

      <Suspense fallback={<SkeletonScreen />}>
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
              element={
                <RotaPermissao
                  permissao="visao_geral"
                  inicio
                >
                  <VisaoGeral />
                </RotaPermissao>
              }
            />
            <Route
              path="empresa"
              element={
                <RotaPermissao permissao="empresa">
                  <Configuracoes
                    key="empresa"
                    secao="empresa"
                  />
                </RotaPermissao>
              }
            />
            <Route
              path="aparencia"
              element={
                <RotaPermissao permissao="identidade_visual">
                  <Configuracoes
                    key="aparencia"
                    secao="aparencia"
                  />
                </RotaPermissao>
              }
            />
            <Route
              path="banners"
              element={
                <RotaPermissao permissao="banners">
                  <Banners />
                </RotaPermissao>
              }
            />
            <Route
              path="categorias"
              element={
                <RotaPermissao permissao="categorias">
                  <CategoriasAdmin />
                </RotaPermissao>
              }
            />
            <Route
              path="vitrines"
              element={
                <RotaPermissao permissao="vitrines">
                  <VitrinesAdmin />
                </RotaPermissao>
              }
            />
            <Route
              path="produtos"
              element={
                <RotaPermissao permissao="produtos_visualizar">
                  <ProdutosAdmin />
                </RotaPermissao>
              }
            />
            <Route
              path="funcionalidades"
              element={
                <RotaPermissao permissao="funcionalidades">
                  <Configuracoes
                    key="funcionalidades"
                    secao="funcionalidades"
                  />
                </RotaPermissao>
              }
            />
            <Route
              path="comercial"
              element={
                <RotaPermissao permissao="configurar_comercial">
                  <ComercialAdmin />
                </RotaPermissao>
              }
            />
            <Route
              path="pagamentos"
              element={
                <RotaPermissao permissao="pagamentos">
                  <Configuracoes
                    key="pagamentos"
                    secao="pagamentos"
                  />
                </RotaPermissao>
              }
            />
            <Route
              path="estoque"
              element={
                <RotaPermissao permissao="configurar_estoque">
                  <EstoqueAdmin />
                </RotaPermissao>
              }
            />
            <Route
              path="entrega"
              element={
                <RotaPermissao permissao="entrega">
                  <Configuracoes
                    key="entrega"
                    secao="entrega"
                  />
                </RotaPermissao>
              }
            />
            <Route
              path="usuarios"
              element={
                <RotaPermissao permissao="usuarios">
                  <Usuarios />
                </RotaPermissao>
              }
            />
            <Route
              path="permissoes"
              element={
                <RotaPermissao permissao="permissoes">
                  <Permissoes />
                </RotaPermissao>
              }
            />
            <Route
              path="clientes"
              element={
                <RotaPermissao permissao="clientes">
                  <Clientes />
                </RotaPermissao>
              }
            />
            <Route
              path="historico"
              element={
                <RotaPermissao permissao="historico_visualizar">
                  <HistoricoAtividades />
                </RotaPermissao>
              }
            />
            <Route
              path="seo"
              element={
                <RotaPermissao permissao="seo">
                  <SeoAdmin />
                </RotaPermissao>
              }
            />
            <Route
              path="*"
              element={<NaoEncontrado administrativo />}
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
                    path="/produto/:id/:slug?"
                    element={
                      <RotaProdutoSeo>
                        <RotaProduto />
                      </RotaProdutoSeo>
                    }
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

                  <Route
                    path="/minha-conta"
                    element={
                      <RotaProtegida perfil="cliente">
                        <MinhaConta />
                      </RotaProtegida>
                    }
                  />

                  <Route
                    path="/sobre"
                    element={<PaginaInstitucional tipo="sobre" />}
                  />

                  <Route
                    path="/privacidade"
                    element={<PaginaInstitucional tipo="privacidade" />}
                  />

                  <Route
                    path="/termos"
                    element={<PaginaInstitucional tipo="termos" />}
                  />

                  <Route
                    path="*"
                    element={<NaoEncontrado />}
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

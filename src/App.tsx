import { Routes, Route, useParams } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import HeroBanner from "./components/catalog/HeroBanner";
import Categorias from "./components/catalog/Categorias";

import ProdutosDestaque from "./components/catalog/ProdutosDestaque";
import ProdutoDetalhes from "./pages/ProdutoDetalhes";
import Produtos from "./pages/Produtos";

import TodasCategorias from "./pages/TodasCategorias";

function Home() {
  return (
    <>
      <HeroBanner />
      <Categorias />
      <ProdutosDestaque />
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
    <MainLayout>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/produto/:id" element={<RotaProduto />} />

        <Route path="/produtos" element={<Produtos key="todos" />} />

        <Route path="/categoria/:slug" element={<RotaCategoria />} />

        <Route path="/categorias" element={<TodasCategorias />} />

        <Route path="/novidades" element={<Produtos key="novidades" modo="novidades" />} />

        <Route path="/destaques" element={<Produtos key="destaques" modo="destaques" />} />
      </Routes>
    </MainLayout>
  );
}

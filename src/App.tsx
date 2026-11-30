import MainLayout from "./layouts/MainLayout";
import HeroBanner from "./components/catalog/HeroBanner";
import Categorias from "./components/catalog/Categorias";
import ProdutosDestaque from "./components/catalog/ProdutosDestaque";

export default function App() {
  return (
    <MainLayout>
      <HeroBanner />

      <Categorias />

      <ProdutosDestaque />
    </MainLayout>
  );
}

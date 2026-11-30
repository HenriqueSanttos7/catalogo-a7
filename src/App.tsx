import MainLayout from "./layouts/MainLayout";
import HeroBanner from "./components/catalog/HeroBanner";
import Categorias from "./components/catalog/Categorias";

export default function App() {
  return (
    <MainLayout>
      <HeroBanner />

      <Categorias />

      <section id="produtos" className="mt-10">
        <h2 className="text-2xl font-semibold">Todos os produtos</h2>
      </section>
    </MainLayout>
  );
}

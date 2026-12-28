import HeroBanner from "../components/catalog/HeroBanner";
import Categorias from "../components/catalog/Categorias";
import VitrinesHome from "../components/catalog/VitrinesHome";
import VisualizadosRecentemente from "../components/catalog/VisualizadosRecentemente";
import ScrollReveal from "../components/ui/ScrollReveal";

export default function Home() {
  return (
    <>
      <HeroBanner />

      <ScrollReveal>
        <Categorias />
      </ScrollReveal>

      <ScrollReveal>
        <VitrinesHome />
      </ScrollReveal>

      <VisualizadosRecentemente />
    </>
  );
}

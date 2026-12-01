import { useEffect, useState, useRef } from "react";
import { ChevronLeft, ChevronRight, ArrowRight, Pause, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { banners } from "../../mocks/banners";

export default function HeroBanner() {
  const [bannerAtual, setBannerAtual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const toqueInicio = useRef(0);
  const toqueFim = useRef(0);

  // AVANÇAR BANNER
  function proximoBanner() {
    setBannerAtual((prev) => (prev + 1) % banners.length);
  }

  // VOLTAR BANNER
  function bannerAnterior() {
    setBannerAtual((prev) => (prev - 1 + banners.length) % banners.length);
  }

  // CONTROLE DE DESLIZE NO CELULAR
  function iniciarToque(e: React.TouchEvent) {
    toqueInicio.current = e.touches[0].clientX;
    toqueFim.current = toqueInicio.current;
  }

  function moverToque(e: React.TouchEvent) {
    toqueFim.current = e.touches[0].clientX;
  }

  function finalizarToque() {
    const distancia = toqueInicio.current - toqueFim.current;

    if (distancia > 50) {
      proximoBanner();
    } else if (distancia < -50) {
      bannerAnterior();
    }
  }

  // TROCA AUTOMÁTICA
  useEffect(() => {
    if (pausado) return;

    const intervalo = setInterval(() => {
      setBannerAtual((prev) => (prev + 1) % banners.length);
    }, 6000);

    return () => clearInterval(intervalo);
  }, [pausado, bannerAtual]);

  return (
    <section
      className="relative touch-pan-y overflow-hidden rounded-xl"
      aria-label="Banners em destaque"
      onTouchStart={iniciarToque}
      onTouchMove={moverToque}
      onTouchEnd={finalizarToque}
    >

      {/* BANNERS */}
      <div className="relative aspect-[3/4] md:aspect-[12/5]">
        {banners.map((banner, index) => (
          <div key={banner.id} aria-hidden={bannerAtual !== index} className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${bannerAtual === index ? "z-10 opacity-100" : "pointer-events-none opacity-0"}`}>
            
            {/* IMAGEM RESPONSIVA */}
            <picture>
              <source media="(min-width: 768px)" srcSet={banner.desktop} />

              <img src={banner.mobile} alt={banner.subtitulo} className="h-full w-full object-contain" />
            </picture>

            {/* DEGRADÊ SOBRE A IMAGEM */}
            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent md:bg-linear-to-r md:from-black/70 md:via-black/20 md:to-transparent" />

            {/* LEGENDA SOBRE A IMAGEM */}
            <div className="absolute inset-0 flex flex-col items-start justify-end p-6 pb-20 text-white md:justify-center md:p-12 lg:p-16">
              <p className="mb-3 text-xs font-medium uppercase tracking-widest">
                {banner.subtitulo}
              </p>

              <h2 className="max-w-lg text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">{banner.titulo}</h2>

              <Link to={banner.categoria} tabIndex={bannerAtual === index ? 0 : -1}
                className="mt-6 inline-flex items-center justify-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-gray-200"
              >
                {banner.botao}

                <ArrowRight size={18} strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* SETA ANTERIOR */}
      <button 
        type="button"
        onClick={bannerAnterior} 
        aria-label="Banner anterior" 
        className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-black/20 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/40 md:block">
        <ChevronLeft size={24} strokeWidth={1.5} />
      </button>

      {/* PRÓXIMA SETA */}
      <button 
        type="button"
        onClick={proximoBanner}
        aria-label="Próximo banner"
        className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-black/20 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/40 md:block">
        <ChevronRight size={24} strokeWidth={1.5} />
      </button>

      {/* INDICADORES */}
      <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/20 px-3 py-1 backdrop-blur-sm">
        {banners.map((banner, index) => (
          <button key={banner.id} 
          type="button" 
          onClick={() => setBannerAtual(index)} 
          aria-label={`Exibir banner ${index + 1}`} 
          aria-current={bannerAtual === index ? "true" : undefined} 
          className="flex h-8 items-center px-1">
            <span className={`h-2 rounded-full transition-all duration-300 ${bannerAtual === index ? "w-6 bg-white" : "w-2 bg-white/50"}`} />
          </button>
        ))}

        <button
          type="button" 
          onClick={() => setPausado((prev) => !prev)} 
          aria-label={pausado ? "Reproduzir carrossel" : "Pausar carrossel"} 
          className="p-2 text-white">
          {pausado ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
    </section>
  );
}

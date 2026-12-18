import { useEffect, useState, useRef } from "react";
import type { TouchEvent, MouseEvent } from "react";
import { ChevronLeft, ChevronRight, ArrowRight, Pause, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { useBannersStore } from "../../stores/bannersStore";

export default function HeroBanner() {
  const [bannerAtual, setBannerAtual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const toqueInicio = useRef(0);
  const toqueFim = useRef(0);
  const arrastou = useRef(false);

  const bannersSalvos = useBannersStore((state) => state.banners);
  const banners = bannersSalvos.filter((banner) => banner.ativo).sort((a, b) => a.ordem - b.ordem);
  const total = banners.length;
  const indiceAtual = total > 0 ? bannerAtual % total : 0;

  function proximoBanner() {
    if (total > 1) setBannerAtual((prev) => (prev + 1) % total);
  }

  function bannerAnterior() {
    if (total > 1) setBannerAtual((prev) => ((prev % total) - 1 + total) % total);
  }

  function iniciarToque(e: TouchEvent) {
    toqueInicio.current = e.touches[0].clientX;
    toqueFim.current = toqueInicio.current;
    arrastou.current = false;
  }

  function moverToque(e: TouchEvent) {
    toqueFim.current = e.touches[0].clientX;
    if (Math.abs(toqueInicio.current - toqueFim.current) > 12) arrastou.current = true;
  }

  function finalizarToque() {
    const distancia = toqueInicio.current - toqueFim.current;
    if (distancia > 50) proximoBanner();
    else if (distancia < -50) bannerAnterior();
  }

  function evitarCliqueAoArrastar(e: MouseEvent<HTMLAnchorElement>) {
    if (arrastou.current && e.detail !== 0) e.preventDefault();
  }

  useEffect(() => {
    if (pausado || total < 2) return;
    const intervalo = setInterval(() => {
      setBannerAtual((prev) => (prev + 1) % total);
    }, 6000);
    return () => clearInterval(intervalo);
  }, [pausado, total]);

  if (total === 0) return null;

  return (
    <section
      className="relative touch-pan-y overflow-hidden rounded-xl"
      aria-label="Banners em destaque"
      onTouchStart={iniciarToque}
      onTouchMove={moverToque}
      onTouchEnd={finalizarToque}
      onTouchCancel={() => { arrastou.current = true; }}
      onPointerDown={(e) => { if (e.pointerType !== "touch") arrastou.current = false; }}
    >
      <div className="relative aspect-3/4 md:aspect-12/5">
        {banners.map((banner, index) => {
          const ativo = indiceAtual === index;
          const somenteImagem = banner.somenteImagem === true;
          const link = banner.link.trim();
          // O painel aceita somente caminhos internos.
          const linkValido = link.startsWith("/") && !link.startsWith("//") && !link.includes("\\") &&
            !Array.from(link).some((caractere) => caractere.charCodeAt(0) < 32 || caractere.charCodeAt(0) === 127);
          const imagem = (
            <picture className="block h-full w-full">
              <source media="(max-width: 767px)" srcSet={banner.imagemMobile || banner.imagemDesktop} />
              <img
                src={banner.imagemDesktop}
                alt={banner.titulo.trim() || `Banner promocional ${index + 1}`}
                className="h-full w-full object-cover"
                draggable={false}
              />
            </picture>
          );

          return (
            <div key={banner.id} aria-hidden={!ativo} className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${ativo ? "z-10 opacity-100" : "pointer-events-none opacity-0"}`}>
              {somenteImagem ? (
                banner.bannerClicavel && linkValido ? (
                  <Link
                    to={link}
                    tabIndex={ativo ? 0 : -1}
                    aria-label={banner.titulo.trim() ? `Abrir: ${banner.titulo}` : `Abrir promoção ${index + 1}`}
                    onClick={evitarCliqueAoArrastar}
                    className="block h-full w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
                  >
                    {imagem}
                  </Link>
                ) : imagem
              ) : (
                <>
                  {imagem}
                  <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent md:bg-linear-to-r md:from-black/70 md:via-black/20 md:to-transparent" />
                  <div className="absolute inset-0 flex flex-col items-start justify-end p-6 pb-20 text-white md:justify-center md:p-12 lg:p-16">
                    <p className="mb-3 text-xs font-medium uppercase tracking-widest">{banner.subtitulo}</p>
                    <h2 className="max-w-lg text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">{banner.titulo}</h2>
                    {banner.textoBotao && linkValido && (
                      <Link to={link} onClick={evitarCliqueAoArrastar} tabIndex={ativo ? 0 : -1} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-medium text-primary transition-colors hover:bg-gray-100">
                        {banner.textoBotao}
                        <ArrowRight size={18} strokeWidth={1.5} />
                      </Link>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {total > 1 && (
        <>
          <button type="button" onClick={bannerAnterior} aria-label="Banner anterior" className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-black/20 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/40 md:block">
            <ChevronLeft size={24} strokeWidth={1.5} />
          </button>
          <button type="button" onClick={proximoBanner} aria-label="Próximo banner" className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-black/20 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/40 md:block">
            <ChevronRight size={24} strokeWidth={1.5} />
          </button>
          <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/20 px-3 py-1 backdrop-blur-sm">
            {banners.map((banner, index) => (
              <button key={banner.id} type="button" onClick={() => setBannerAtual(index)} aria-label={`Exibir banner ${index + 1}`} aria-current={indiceAtual === index ? "true" : undefined} className="flex h-8 items-center px-1">
                <span className={`h-2 rounded-full transition-all duration-300 ${indiceAtual === index ? "w-6 bg-white" : "w-2 bg-white/50"}`} />
              </button>
            ))}
            <button type="button" onClick={() => setPausado((prev) => !prev)} aria-label={pausado ? "Reproduzir carrossel" : "Pausar carrossel"} className="p-2 text-white">
              {pausado ? <Play size={14} /> : <Pause size={14} />}
            </button>
          </div>
        </>
      )}
    </section>
  );
}

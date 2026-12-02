import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export default function ScrollReveal({ children, delay = 0, className = "" }: ScrollRevealProps) {
  const elementoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const elemento = elementoRef.current;

    if (!elemento) return;

    if (!("IntersectionObserver" in window)) {
      elemento.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          elemento.classList.add("is-visible");

          // ANIMAR APENAS UMA VEZ
          observer.unobserve(elemento);
        }
      },
      {
        threshold: 0.05,
      },
    );

    observer.observe(elemento);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementoRef}
      className={`scroll-reveal ${className}`}
      style={{
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

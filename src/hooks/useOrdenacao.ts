import { useEffect, useId, useRef, useState, type PointerEvent } from "react";

type Arraste = { id: number; ponteiro: number; x: number; y: number };

// Pointer Events funcionam com mouse, caneta e toque. A alça é a única
// superfície que bloqueia a rolagem por toque; os demais controles continuam normais.
export function useOrdenacao(reordenar: (origem: number, destino: number) => void, bloqueado = false) {
  const listaId = useId();
  const atual = useRef<Arraste | null>(null);
  const frame = useRef<number | null>(null);
  const [origem, setOrigem] = useState<number | null>(null);
  const [alvo, setAlvo] = useState<number | null>(null);

  useEffect(() => () => { if (frame.current !== null) cancelAnimationFrame(frame.current); }, []);

  function encontrar(x: number, y: number) {
    const item = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-ordenavel-lista]");
    if (item?.dataset.ordenavelLista !== listaId) return null;
    const id = Number(item.dataset.ordenavelId);
    return Number.isFinite(id) ? id : null;
  }

  function animarRolagem() {
    const drag = atual.current;
    if (!drag) { frame.current = null; return; }
    const limite = 68;
    const delta = drag.y < limite ? -12 : drag.y > window.innerHeight - limite ? 12 : 0;
    if (delta) {
      window.scrollBy(0, delta);
      setAlvo(encontrar(drag.x, drag.y));
    }
    frame.current = requestAnimationFrame(animarRolagem);
  }

  function finalizar() {
    atual.current = null;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    setOrigem(null);
    setAlvo(null);
  }

  function alca(id: number) {
    return {
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
        if (bloqueado || event.button !== 0 || atual.current) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        atual.current = { id, ponteiro: event.pointerId, x: event.clientX, y: event.clientY };
        setOrigem(id);
        setAlvo(id);
        frame.current = requestAnimationFrame(animarRolagem);
      },
      onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
        if (atual.current?.ponteiro !== event.pointerId) return;
        atual.current.x = event.clientX;
        atual.current.y = event.clientY;
        setAlvo(encontrar(event.clientX, event.clientY));
      },
      onPointerUp: (event: PointerEvent<HTMLButtonElement>) => {
        const drag = atual.current;
        if (!drag || drag.ponteiro !== event.pointerId) return;
        const destino = encontrar(event.clientX, event.clientY);
        finalizar();
        if (!bloqueado && destino !== null && destino !== drag.id) reordenar(drag.id, destino);
      },
      onPointerCancel: (event: PointerEvent<HTMLButtonElement>) => {
        if (atual.current?.ponteiro === event.pointerId) finalizar();
      },
      onLostPointerCapture: (event: PointerEvent<HTMLButtonElement>) => {
        if (atual.current?.ponteiro === event.pointerId) finalizar();
      },
    };
  }

  function item(id: number) {
    return {
      "data-ordenavel-lista": listaId,
      "data-ordenavel-id": id,
    };
  }

  function destaque(id: number) {
    return origem === id ? " opacity-60 ring-1 ring-primary/30" : origem !== null && alvo === id ? " ring-2 ring-primary" : "";
  }

  return { alca, item, destaque };
}

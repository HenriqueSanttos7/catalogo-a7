import type { Empresa } from "../types/Empresa";

export function aplicarTema(empresa: Empresa) {
  const root = document.documentElement;
  const tema = empresa.identidadeVisual;

  root.style.setProperty("--color-primary", tema.primary);

  root.style.setProperty("--color-primary-hover", tema.primaryHover);

  root.style.setProperty("--color-secondary", tema.secondary);

  root.style.setProperty(
    "--degrade",
    `linear-gradient(90deg, ${empresa.identidadeVisual.primary} 0%, ${empresa.identidadeVisual.secondary} 100%)`
  );

  root.style.setProperty("--color-background", tema.background);

  root.style.setProperty("--color-foreground", tema.foreground);

  root.style.setProperty("--font-sans", tema.fonte);

  // TÍTULO DA PÁGINA
  document.title = empresa.nome;

  // FAVICON AUTOMÁTICO A PARTIR DA LOGOMARCA

  let favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');

  if (!favicon) {
    favicon = document.createElement("link");
    favicon.rel = "icon";
    document.head.appendChild(favicon);
  }

  favicon.removeAttribute("type");
  favicon.href = empresa.logo || "/favicon.svg";
}

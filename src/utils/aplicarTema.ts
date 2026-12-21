import type { Empresa } from "../types/Empresa";
import { resolverModoDark } from "./configuracaoModoDark";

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

  // Variáveis do modo dark ficam disponíveis, mas só são usadas no CSS
  // quando o visitante escolhe o tema escuro.
  const dark = resolverModoDark(empresa);
  const variaveisDark = {
    "--a7-dark-page": dark.background,
    "--a7-dark-surface": dark.surface,
    "--a7-dark-raised": dark.raised,
    "--a7-dark-input": dark.raised,
    "--a7-dark-border": dark.border,
    "--a7-dark-text": dark.foreground,
    "--a7-dark-muted": dark.muted,
    "--a7-dark-accent": dark.destaque,
    "--a7-dark-button": dark.primary,
    "--a7-dark-button-hover": dark.primaryHover,
    "--a7-dark-secondary": dark.secondary,
    "--a7-dark-button-text": dark.textoBotao,
    "--a7-dark-hover-text": dark.textoHover,
    "--a7-dark-accent-text": dark.textoDestaque,
    "--a7-dark-gradient-end": dark.fimDegrade,
  };

  for (const [chave, valor] of Object.entries(variaveisDark)) {
    root.style.setProperty(chave, valor);
  }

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

import { useState, type ImgHTMLAttributes } from "react";

// Ícone vetorial neutro, embutido: não depende de upload nem de requisição extra.
const imagemNeutra = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="none" stroke="#9ca3af" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M50 24 72 36.5v27L50 76 28 63.5v-27L50 24Z"/><path d="m28 36.5 22 12.8 22-12.8M50 49.3V76M39 30.3l22 12.8"/></g></svg>'
);

interface ImagemProdutoProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "onError" | "alt"> {
  src?: string | null;
  alt: string;
}

function ImagemComFallback({ src, alt, ...props }: ImagemProdutoProps) {
  const [falhou, setFalhou] = useState(false);
  const semFoto = !src || falhou;

  return (
    <img
      {...props}
      src={semFoto ? imagemNeutra : src ?? imagemNeutra}
      alt={semFoto && alt ? `${alt} — sem foto disponível` : alt}
      onError={semFoto ? undefined : () => setFalhou(true)}
    />
  );
}

export default function ImagemProduto({ src, ...props }: ImagemProdutoProps) {
  const url = src?.trim() || "";
  // Trocar a URL reinicia o fallback e permite carregar a nova foto.
  return <ImagemComFallback key={url} src={url} {...props} />;
}

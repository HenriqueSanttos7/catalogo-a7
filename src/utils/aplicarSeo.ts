import type { MetadadosSeo } from "./seoCatalogo";

// Atualiza também as tags iniciais de index.html, sem criar duplicatas.
export function aplicarSeo(dados: MetadadosSeo, doc: Document = document) {
  doc.title = dados.titulo;
  function meta(atributo: "name" | "property", chave: string, valor?: string) {
    const elementos = [...doc.head.querySelectorAll<HTMLMetaElement>(`meta[${atributo}="${chave}"]`)];
    // Remove valores antigos ao mudar para uma rota privada ou para um item sem imagem.
    if (!valor) {
      elementos.forEach((el) => el.remove());
      return;
    }
    const tag = elementos[0] ?? doc.createElement("meta");
    tag.setAttribute(atributo, chave);
    tag.content = valor;
    if (!elementos.length) doc.head.appendChild(tag);
    elementos.slice(1).forEach((el) => el.remove());
  }

  const urls = [...doc.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]')];
  if (dados.publica && dados.url) {
    const tag = urls[0] ?? doc.createElement("link");
    tag.rel = "canonical";
    tag.href = dados.url;
    if (!urls.length) doc.head.appendChild(tag);
    urls.slice(1).forEach((el) => el.remove());
  } else urls.forEach((el) => el.remove());

  meta("name", "robots", dados.robots);
  meta("name", "description", dados.publica ? dados.descricao : undefined);
  meta("property", "og:title", dados.publica ? dados.titulo : undefined);
  meta("property", "og:description", dados.publica ? dados.descricao : undefined);
  meta("property", "og:site_name", dados.publica ? dados.nomeSite : undefined);
  meta("property", "og:locale", dados.publica ? "pt_BR" : undefined);
  meta("property", "og:type", dados.publica ? "website" : undefined);
  meta("property", "og:url", dados.publica ? dados.url : undefined);
  meta("property", "og:image", dados.publica ? dados.imagem : undefined);
  meta("property", "og:image:alt", dados.publica ? dados.imagemAlt : undefined);
  // Dimensões ou tipo estáticos de uma imagem antiga não devem sobreviver à troca.
  for (const chave of ["og:image:width", "og:image:height", "og:image:type", "og:image:secure_url"]) {
    meta("property", chave, undefined);
  }
  meta("name", "twitter:card", dados.publica ? (dados.imagem ? "summary_large_image" : "summary") : undefined);
  meta("name", "twitter:title", dados.publica ? dados.titulo : undefined);
  meta("name", "twitter:description", dados.publica ? dados.descricao : undefined);
  meta("name", "twitter:image", dados.publica ? dados.imagem : undefined);
  meta("name", "twitter:image:alt", dados.publica ? dados.imagemAlt : undefined);
}

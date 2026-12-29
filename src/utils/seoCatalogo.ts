import { obterConfiguracaoEstoque, produtoVisivel } from "./politicaEstoque";
import type { Empresa, ConfiguracaoSeo } from "../types/Empresa";
import type { Produto } from "../types/Produto";
import type { Categoria } from "../types/Categoria";

export const seoPadrao: ConfiguracaoSeo = {
  nomeSite: "", tituloInicio: "", descricao: "", imagemCompartilhamento: "",
  dominioPublico: "", permitirIndexacao: false,
};

export function obterConfiguracaoSeo(empresa: Empresa): ConfiguracaoSeo {
  const seo = empresa.seo;
  const texto = (valor: unknown) => typeof valor === "string" ? valor : "";
  return {
    nomeSite: texto(seo?.nomeSite), tituloInicio: texto(seo?.tituloInicio),
    descricao: texto(seo?.descricao), imagemCompartilhamento: texto(seo?.imagemCompartilhamento),
    dominioPublico: texto(seo?.dominioPublico), permitirIndexacao: seo?.permitirIndexacao === true,
  };
}

export function criarSlug(texto: string): string {
  return texto.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "").slice(0, 100).replace(/-+$/g, "") || "produto";
}

export function rotaProduto(produto: Pick<Produto, "id" | "nome">): string {
  return `/produto/${encodeURIComponent(String(produto.id))}/${criarSlug(produto.nome)}`;
}

// O ID permanece estável mesmo que o nome/slug seja alterado.
export function normalizarDominio(valor: string): string | undefined {
  if (!valor.trim() || /\s/.test(valor.trim())) return undefined;
  try {
    const u = new URL(valor.trim());
    if (u.protocol !== "https:" || u.username || u.password || u.pathname !== "/" || u.search || u.hash) return undefined;
    if (!u.hostname.includes(".") || !/[a-z]/i.test(u.hostname) ||
      /(?:^|\.)(localhost|local|test|invalid|example|internal)$/i.test(u.hostname)) return undefined;
    return u.origin;
  } catch { return undefined; }
}

export function urlProdutoCompartilhamento(produto: Pick<Produto, "id" | "nome">, empresa: Empresa, origemAtual: string) {
  return new URL(rotaProduto(produto), normalizarDominio(obterConfiguracaoSeo(empresa).dominioPublico) ?? origemAtual).href;
}

// Apenas endereços reais e públicos: data: e blob: não são acessíveis a robôs.
export function imagemPublica(valor: string | undefined, origem: string): string | undefined {
  const s = valor?.trim();
  if (!s || s.includes("\\") || (!s.startsWith("/") && !/^https:\/\//i.test(s)) || s.startsWith("//")) return undefined;
  try {
    const u = new URL(s, origem);
    if (!["https:", "http:"].includes(u.protocol) || u.username || u.password) return undefined;
    // JPG/PNG são recomendados; URLs sem extensão de CDN também são permitidas.
    if (/\.(svg|avif|gif|ico|bmp|heic|pdf)$/i.test(u.pathname)) return undefined;
    u.hash = "";
    return u.href;
  } catch { return undefined; }
}

function textoLimpo(texto: unknown, max: number): string {
  if (typeof texto !== "string") return "";
  const limpo = texto.replace(/<[^>]*>/g, " ").replace(/^\s*#+\s*/gm, "")
    .replace(/\s+/g, " ").trim();
  if (limpo.length <= max) return limpo;
  const trecho = limpo.slice(0, max - 1);
  const ultimoEspaco = trecho.lastIndexOf(" ");
  return (ultimoEspaco > max * 0.6 ? trecho.slice(0, ultimoEspaco) : trecho) + "…";
}

interface EntradaSeo {
  empresa: Empresa;
  produtos: readonly Produto[];
  categorias: readonly Categoria[];
  pathname: string;
  search?: string;
  origemAtual: string;
  desenvolvimento: boolean;
}

export interface MetadadosSeo {
  titulo: string;
  descricao: string;
  nomeSite: string;
  url?: string;
  imagem?: string;
  imagemAlt?: string;
  robots: "index, follow" | "noindex, follow" | "noindex, nofollow";
  publica: boolean;
}

export function resolverSeo({ empresa, produtos, categorias, pathname, search = "", origemAtual, desenvolvimento }: EntradaSeo): MetadadosSeo {
  const configuracao = obterConfiguracaoSeo(empresa);
  const nomeSite = textoLimpo(configuracao.nomeSite, 80) || textoLimpo(empresa.nome, 80) || "Catálogo";
  const descricaoGeral = textoLimpo(configuracao.descricao, 200) || textoLimpo(empresa.descricao, 200) ||
    `Conheça os produtos e novidades de ${nomeSite}.`;
  const dominio = normalizarDominio(configuracao.dominioPublico);
  const origem = dominio ?? origemAtual;
  const imagemGeral = imagemPublica(configuracao.imagemCompartilhamento, origem) || imagemPublica(empresa.logo, origem);
  const path = pathname.replace(/\/+$/, "") || "/";
  const ativo = new Set(categorias.filter((c) => c.ativo).map((c) => c.slug));
  const politica = obterConfiguracaoEstoque(empresa.estoque);
  let descricao = descricaoGeral, titulo = "", publica = true, canonica = path;
  let imagem = imagemGeral, imagemAlt = nomeSite;
  const partesProduto = /^\/produto\/([^/]+)(?:\/[^/]+)?$/.exec(path);
  const partesCategoria = /^\/categoria\/([^/]+)$/.exec(path);
  let privada = false;
  if (path === "/") {
    titulo = textoLimpo(configuracao.tituloInicio, 100) || nomeSite;
  } else if (partesProduto) {
    const produto = produtos.find((p) => String(p.id) === partesProduto[1] && produtoVisivel(p, ativo, politica));
    if (produto) {
      titulo = textoLimpo(produto.nome, 100);
      descricao = textoLimpo(produto.descricao, 200) || textoLimpo(`Conheça ${produto.nome} no catálogo de ${nomeSite}.`, 200);
      const foto = [produto.imagem, ...(produto.imagens ?? [])].map((i) => imagemPublica(i, origem)).find(Boolean);
      imagem = foto ?? imagemGeral;
      imagemAlt = foto ? produto.nome : nomeSite;
      canonica = rotaProduto(produto);
    } else { titulo = "Produto não encontrado"; publica = false; }
  } else if (partesCategoria) {
    let slug = partesCategoria[1];
    try { slug = decodeURIComponent(slug); } catch { /* rota inválida */ }
    const categoria = categorias.find((c) => c.slug === slug && c.ativo);
    if (categoria) {
      titulo = categoria.nome;
      descricao = textoLimpo(`Explore os produtos da categoria ${categoria.nome} no catálogo de ${nomeSite}.`, 200);
      imagem = (categoria.tipoVisual === "imagem" ? imagemPublica(categoria.imagem, origem) : undefined) || imagemGeral;
      imagemAlt = imagem !== imagemGeral ? categoria.nome : nomeSite;
      canonica = `/categoria/${encodeURIComponent(categoria.slug)}`;
    } else { titulo = "Categoria não encontrada"; publica = false; }
  } else if (path === "/produtos") {
    titulo = "Todos os produtos";
  } else if (path === "/categorias") {
    titulo = "Categorias";
  } else if (path === "/novidades") {
    titulo = "Novidades"; publica = empresa.funcionalidades.novidades;
  } else if (path === "/destaques") {
    titulo = "Destaques"; publica = empresa.funcionalidades.destaques;
  } else if (path === "/sobre") {
    titulo = "Sobre a empresa";
    descricao = textoLimpo(empresa.paginasInstitucionais?.sobre ?? "", 200) || descricaoGeral;
  } else if (path === "/privacidade" || path === "/termos") {
    titulo = path === "/privacidade" ? "Política de privacidade" : "Termos de uso";
    descricao = textoLimpo(`Consulte ${titulo.toLowerCase()} de ${nomeSite}.`, 200);
  } else {
    const paginasPrivadas: Record<string, string> = {
      "/login": "Entrar", "/cadastro": "Cadastro", "/carrinho": "Carrinho",
      "/favoritos": "Favoritos", "/minha-conta": "Minha conta",
      "/admin/login": "Acesso administrativo",
    };
    const painel = path === "/admin" || path.startsWith("/admin/");
    titulo = paginasPrivadas[path] ?? (painel ? "Painel administrativo" : "Página não encontrada");
    privada = painel || Object.prototype.hasOwnProperty.call(paginasPrivadas, path);
    publica = false;
  }
  if (path !== "/") titulo = `${titulo || nomeSite} | ${nomeSite}`;
  const temParametros = [...new URLSearchParams(search).keys()].some((chave) => !/^utm_/i.test(chave) && !["gclid", "fbclid"].includes(chave));
  if (!publica) {
    return { titulo: textoLimpo(titulo, 160), descricao: "", nomeSite, robots: privada ? "noindex, nofollow" : "noindex, follow", publica: false };
  }
  const indexar = configuracao.permitirIndexacao && Boolean(dominio) && !desenvolvimento && !temParametros;
  return {
    titulo: textoLimpo(titulo, 160), descricao, nomeSite,
    url: new URL(canonica, origem).href,
    imagem, imagemAlt: imagem ? textoLimpo(imagemAlt, 200) : undefined,
    robots: indexar ? "index, follow" : "noindex, follow",
    publica,
  };
}

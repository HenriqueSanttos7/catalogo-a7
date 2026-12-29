import type { Produto } from "../types/Produto";
import type {
  Atividade,
  AlteracaoCampo,
  AlteracaoProduto,
  AutorAtividade,
  TipoAtividade,
} from "../types/Atividade";

export const LIMITE_ATIVIDADES = 200;
// Limite conservador em unidades UTF-16; divide importações muito grandes em lotes.
export const LIMITE_HISTORICO = 750_000;

const campos = {
  codigo: "Código",
  nome: "Produto",
  marca: "Marca",
  descricao: "Descrição",
  preco: "Preço",
  precoAntigo: "Preço antigo",
  precoCrediario: "Crediário",
  formaPagamento: "Forma de pagamento",
  promocaoSite: "Oferta exclusiva",
  novidade: "Novidade",
  estoque: "Estoque",
  categoria: "Categoria",
  imagem: "Foto principal",
  destaque: "Destaque",
  imagens: "Galeria de imagens",
  especificacoes: "Especificações",
  ativo: "Ativo",
  codigoBarras: "Código de barras",
  referencia: "Referência",
  unidade: "Unidade",
  fabricante: "Fabricante",
  disponivelEcommerce: "Exibir no catálogo",
  disponivelVenda: "Disponível para venda",
  permiteEntrega: "Permite entrega",
} satisfies Record<Exclude<keyof Produto, "id">, string>;

type Campo = keyof typeof campos;

export const camposPreco = new Set<string>([
  "preco",
  "precoAntigo",
  "precoCrediario",
  "formaPagamento",
  "promocaoSite",
]);

function textoCurto(valor: string, limite = 500) {
  return valor.length > limite
    ? valor.slice(0, limite) + "… (resumido)"
    : valor;
}

function valorNormalizado(produto: Produto | undefined, campo: Campo): unknown {
  if (!produto) return undefined;
  switch (campo) {
    case "ativo":
    case "disponivelVenda":
    case "disponivelEcommerce":
    case "permiteEntrega":
      return produto[campo] !== false;
    case "promocaoSite":
    case "novidade":
    case "destaque":
      return produto[campo] === true;
    case "imagem":
      return produto.imagem || "";
    case "imagens":
      return produto.imagens ?? [];
    case "especificacoes":
      return Object.fromEntries(
        Object.entries(produto.especificacoes ?? {}).sort(([a], [b]) =>
          a.localeCompare(b)
        )
      );
    case "unidade":
      return produto.unidade ?? "UN";
    default:
      return produto[campo] === "" ? undefined : (produto[campo] ?? undefined);
  }
}

function resumoImagem(valor: unknown) {
  if (typeof valor !== "string" || !valor) return "Sem foto";
  if (valor.startsWith("data:") || valor.startsWith("blob:"))
    return "Imagem enviada";
  return textoCurto(valor, 120);
}

function exibir(valor: unknown, campo: Campo): string | null {
  if (valor === undefined || valor === null || valor === "") return null;
  if (campo === "imagem") return resumoImagem(valor);
  if (campo === "imagens" && Array.isArray(valor))
    return `${valor.length} foto(s)`;
  if (typeof valor === "boolean") return valor ? "Sim" : "Não";
  if (typeof valor === "number") {
    if (
      campo === "preco" ||
      campo === "precoAntigo" ||
      campo === "precoCrediario"
    ) {
      return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });
    }
    return valor.toLocaleString("pt-BR");
  }
  if (campo === "especificacoes" && typeof valor === "object") {
    return textoCurto(
      Object.entries(valor)
        .map(([k, v]) => `${k}: ${String(v)}`)
        .join("; ")
    );
  }
  return textoCurto(String(valor));
}

export function compararProduto(
  anterior: Produto | undefined,
  novo: Produto | undefined
): AlteracaoProduto | null {
  const produto = novo ?? anterior;
  if (!produto) return null;
  const camposAlterados: AlteracaoCampo[] = [];
  for (const campo of Object.keys(campos) as Campo[]) {
    const a = valorNormalizado(anterior, campo);
    const b = valorNormalizado(novo, campo);
    // Para estruturas, comparar os conteúdos, não a identidade do objeto.
    if (
      a === b ||
      (typeof a === "object" &&
        typeof b === "object" &&
        JSON.stringify(a) === JSON.stringify(b))
    )
      continue;
    const antes = exibir(a, campo),
      depois = exibir(b, campo);
    if ((!anterior || !novo) && !antes && !depois) continue;
    camposAlterados.push({
      campo,
      rotulo: campos[campo],
      anterior: antes,
      novo:
        antes === depois ? `${depois ?? "Vazio"} (conteúdo alterado)` : depois,
    });
  }
  if (anterior && novo && !camposAlterados.length) return null;
  return {
    id: produto.id,
    codigo: textoCurto(produto.codigo, 150),
    nome: textoCurto(produto.nome, 200),
    operacao: !anterior ? "inclusao" : !novo ? "exclusao" : "edicao",
    campos: camposAlterados,
  };
}

export function compararListas(
  anteriores: readonly Produto[],
  novos: readonly Produto[]
): AlteracaoProduto[] {
  const antes = new Map(anteriores.map((p) => [p.id, p]));
  const depois = new Map(novos.map((p) => [p.id, p]));
  const alteracoes: AlteracaoProduto[] = [];
  for (const id of new Set([...antes.keys(), ...depois.keys()])) {
    const a = antes.get(id),
      b = depois.get(id);
    if (a === b) continue;
    const alteracao = compararProduto(a, b);
    if (alteracao) alteracoes.push(alteracao);
  }
  return alteracoes;
}

export function criarAtividade(
  tipo: TipoAtividade,
  autor: AutorAtividade,
  alteracoes: AlteracaoProduto[]
): Atividade {
  const id =
    crypto.randomUUID?.() ??
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
      b.toString(16).padStart(2, "0")
    ).join("");
  return {
    id,
    tipo,
    autor: { ...autor },
    data: new Date().toISOString(),
    produtos: alteracoes,
  };
}

export function anexarAtividade(
  historico: readonly Atividade[],
  atividade: Atividade
): Atividade[] {
  if (!atividade.produtos.length) return [...historico];
  let tamanho = JSON.stringify(atividade).length + 2;
  if (tamanho > LIMITE_HISTORICO) {
    throw new Error(
      "Operação muito grande para o histórico local. Divida em lotes menores."
    );
  }
  const lista = [atividade];
  for (const item of historico) {
    if (lista.length >= LIMITE_ATIVIDADES) break;
    tamanho += JSON.stringify(item).length + 1;
    if (tamanho > LIMITE_HISTORICO) break;
    lista.push(item);
  }
  return lista;
}

export type FiltroTipo = "" | TipoAtividade | "precos" | "estoque";
export interface FiltrosHistorico {
  busca: string;
  usuario: string;
  tipo: FiltroTipo;
  inicio: string;
  fim: string;
}

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
function diaLocal(data: string) {
  const d = new Date(data);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function filtrarHistorico(
  historico: readonly Atividade[],
  filtros: FiltrosHistorico
) {
  if (filtros.inicio && filtros.fim && filtros.inicio > filtros.fim) return [];
  const busca = normalizar(filtros.busca.trim());
  return historico.filter((a) => {
    const dia = diaLocal(a.data);
    if (filtros.inicio && dia < filtros.inicio) return false;
    if (filtros.fim && dia > filtros.fim) return false;
    if (filtros.usuario && a.autor.id !== filtros.usuario) return false;
    if (filtros.tipo === "precos") {
      if (
        !a.produtos.some(
          (p) =>
            p.operacao === "edicao" &&
            p.campos.some((c) => camposPreco.has(c.campo))
        )
      )
        return false;
    } else if (filtros.tipo === "estoque") {
      if (
        !a.produtos.some(
          (p) =>
            p.operacao === "edicao" &&
            p.campos.some((c) => c.campo === "estoque")
        )
      )
        return false;
    } else if (filtros.tipo && filtros.tipo !== a.tipo) return false;
    return (
      !busca ||
      normalizar(a.autor.nome).includes(busca) ||
      a.produtos.some(
        (p) =>
          normalizar(p.nome + " " + p.codigo).includes(busca) ||
          p.campos.some(
            (c) =>
              (c.campo === "codigo" || c.campo === "nome") &&
              normalizar(c.anterior ?? "").includes(busca)
          )
      )
    );
  });
}

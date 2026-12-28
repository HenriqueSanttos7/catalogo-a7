import type { Produto } from "../types/Produto";
import type { Categoria } from "../types/Categoria";

export interface AcessoEdicaoMassa {
  editar: boolean;
  precos: boolean;
}

export interface AlteracoesEmMassa {
  categoria?: string;
  ativo?: boolean;
  disponivelEcommerce?: boolean;
  disponivelVenda?: boolean;
  novidade?: boolean;
  destaque?: boolean;
  promocaoSite?: boolean;
  percentual?: number;
}

export type CampoBooleanoMassa = Exclude<keyof AlteracoesEmMassa, "categoria" | "percentual">;

const camposEdicao = ["ativo", "disponivelEcommerce", "disponivelVenda", "novidade", "destaque"] as const;
const camposBooleanos = [...camposEdicao, "promocaoSite"] as const;

export interface MudancaProdutoMassa {
  anterior: Produto;
  novo: Produto;
}

export interface PlanoEdicaoMassa {
  alteracoes: AlteracoesEmMassa;
  originais: Produto[];
  mudancas: MudancaProdutoMassa[];
}

export type ResultadoPlano =
  | { sucesso: true; plano: PlanoEdicaoMassa }
  | { sucesso: false; mensagem: string };

export type ResultadoAplicacao =
  | { sucesso: true; quantidade: number }
  | { sucesso: false; mensagem: string };

export function lerPercentualMassa(texto: string): number | undefined {
  const valor = texto.trim();
  if (!valor) return undefined;
  if (!/^[+-]?\d+(?:[.,]\d{1,2})?$/.test(valor)) return NaN;
  return Number(valor.replace(",", "."));
}

export function valorBooleanoProduto(produto: Produto, campo: CampoBooleanoMassa): boolean {
  return campo === "ativo" || campo === "disponivelEcommerce" || campo === "disponivelVenda"
    ? produto[campo] !== false : produto[campo] === true;
}

function ajustarPreco(valor: number, percentual: number): number {
  if (!Number.isFinite(valor) || valor < 0) return NaN;
  const centavos = Math.round(valor * 100);
  const fator = 10000 + Math.round(percentual * 100);
  const multiplicado = centavos * fator;
  if (!Number.isSafeInteger(centavos) || !Number.isSafeInteger(multiplicado)) return NaN;
  return Math.round(multiplicado / 10000) / 100;
}

export function prepararEdicaoMassa(
  produtos: readonly Produto[],
  ids: readonly number[],
  alteracoes: AlteracoesEmMassa,
  categorias: readonly Categoria[],
  acesso: AcessoEdicaoMassa,
): ResultadoPlano {
  const falha = (mensagem: string): ResultadoPlano => ({ sucesso: false, mensagem });
  const selecionados = new Set(ids);
  if (!selecionados.size) return falha("Selecione pelo menos um produto.");

  const temEdicao = alteracoes.categoria !== undefined || camposEdicao.some((campo) => alteracoes[campo] !== undefined);
  const temPrecos = alteracoes.percentual !== undefined || alteracoes.promocaoSite !== undefined;
  if (!temEdicao && !temPrecos) return falha("Escolha pelo menos uma alteração.");
  if ((temEdicao && !acesso.editar) || (temPrecos && !acesso.precos)) {
    return falha("Seu perfil não permite uma ou mais alterações selecionadas.");
  }

  if (alteracoes.categoria !== undefined && !categorias.some((c) => c.ativo && c.slug === alteracoes.categoria)) {
    return falha("Selecione uma categoria ativa.");
  }
  if (camposBooleanos.some((c) => alteracoes[c] !== undefined && typeof alteracoes[c] !== "boolean")) {
    return falha("A situação selecionada é inválida.");
  }
  const percentual = alteracoes.percentual;
  if (percentual !== undefined && (
    !Number.isFinite(percentual) || percentual === 0 || percentual <= -100 || percentual > 1000 ||
    Math.abs(percentual * 100 - Math.round(percentual * 100)) > 0.000001
  )) {
    return falha("Informe um percentual diferente de zero, entre -99,99% e +1000%, com até duas casas decimais.");
  }

  const originais = produtos.filter((p) => selecionados.has(p.id));
  if (originais.length !== selecionados.size) return falha("A seleção mudou. Selecione novamente os produtos.");
  const mudancas: MudancaProdutoMassa[] = [];

  for (const anterior of originais) {
    let novo = anterior;
    if (alteracoes.categoria !== undefined && alteracoes.categoria !== anterior.categoria) {
      novo = { ...novo, categoria: alteracoes.categoria };
    }
    for (const campo of camposBooleanos) {
      const valor = alteracoes[campo];
      if (valor !== undefined && valor !== valorBooleanoProduto(anterior, campo)) {
        novo = { ...novo, [campo]: valor };
      }
    }
    if (percentual !== undefined) {
      const preco = ajustarPreco(anterior.preco, percentual);
      const precoAntigo = anterior.precoAntigo === undefined ? undefined : ajustarPreco(anterior.precoAntigo, percentual);
      const precoCrediario = anterior.precoCrediario === undefined ? undefined : ajustarPreco(anterior.precoCrediario, percentual);

      if (!Number.isFinite(preco) || (precoAntigo !== undefined && !Number.isFinite(precoAntigo)) ||
        (precoCrediario !== undefined && !Number.isFinite(precoCrediario))) {
        return falha(`Os preços de "${anterior.nome}" não permitem este reajuste. Nenhum produto foi alterado.`);
      }
      if (precoAntigo !== undefined && precoAntigo <= preco) {
        return falha(`O preço antigo de "${anterior.nome}" precisa continuar maior que o preço atual. Revise o cadastro ou o percentual.`);
      }

      if (preco !== anterior.preco || precoAntigo !== anterior.precoAntigo || precoCrediario !== anterior.precoCrediario) {
        novo = { ...novo, preco, precoAntigo, precoCrediario };
      }
    }

    if (novo !== anterior) mudancas.push({ anterior, novo });
  }

  if (!mudancas.length) return falha("Os produtos selecionados já possuem esses valores.");
  return { sucesso: true, plano: { alteracoes: { ...alteracoes }, originais, mudancas } };
}

// Rejeita uma prévia desatualizada (inclusive exclusão ou edição por outra aba).
export function conferirOriginais(produtos: readonly Produto[], plano: PlanoEdicaoMassa): boolean {
  const porId = new Map(produtos.map((p) => [p.id, p]));
  return plano.originais.every((p) => porId.get(p.id) === p);
}

export function aplicarPlanoLista(produtos: readonly Produto[], plano: PlanoEdicaoMassa): Produto[] {
  const porId = new Map(plano.mudancas.map(({ novo }) => [novo.id, novo]));
  return produtos.map((produto) => porId.get(produto.id) ?? produto);
}

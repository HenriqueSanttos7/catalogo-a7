import type { ConfiguracaoModoDark, Empresa } from "../types/Empresa";

export const modoDarkPadrao: ConfiguracaoModoDark = {
  herdarCores: true,
  primary: "#424242",
  primaryHover: "#555555",
  secondary: "#666666",
  destaque: "#d4d4d4",
  background: "#121212",
  surface: "#1c1c1c",
  raised: "#252525",
  border: "#333333",
  foreground: "#ededed",
  muted: "#a3a3a3",
};

export const camposModoDark = [
  { chave: "primary", nome: "Cor primária (botões)" },
  { chave: "primaryHover", nome: "Cor primária hover" },
  { chave: "secondary", nome: "Cor secundária / degradê" },
  { chave: "destaque", nome: "Destaques, links e preços" },
  { chave: "background", nome: "Fundo geral" },
  { chave: "surface", nome: "Cards e header" },
  { chave: "raised", nome: "Menus, inputs e skeleton" },
  { chave: "border", nome: "Bordas" },
  { chave: "foreground", nome: "Textos principais" },
  { chave: "muted", nome: "Textos secundários" },
] as const;

function corValida(valor: unknown, fallback: string): string {
  if (typeof valor !== "string") return fallback;
  if (/^#[0-9a-f]{6}$/i.test(valor)) return valor.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(valor))
    return (
      "#" +
      [...valor.slice(1)]
        .map((c) => c + c)
        .join("")
        .toLowerCase()
    );
  return fallback;
}

export function obterModoDark(
  valor?: Partial<ConfiguracaoModoDark>
): ConfiguracaoModoDark {
  const tema = { ...modoDarkPadrao };
  tema.herdarCores =
    typeof valor?.herdarCores === "boolean"
      ? valor.herdarCores
      : tema.herdarCores;
  for (const { chave } of camposModoDark)
    tema[chave] = corValida(valor?.[chave], tema[chave]);
  return tema;
}

function rgb(cor: string): number[] {
  return [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16));
}

export function misturar(a: string, b: string, proporcao: number): string {
  const canais = rgb(b);
  return (
    "#" +
    rgb(a)
      .map((c, i) =>
        Math.round(c * (1 - proporcao) + canais[i] * proporcao)
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}

function luminancia(cor: string): number {
  const [r, g, b] = rgb(cor).map((c) => {
    const n = c / 255;
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const x = luminancia(a);
  const y = luminancia(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export function textoSobre(cor: string): string {
  return contraste(cor, "#ffffff") >= contraste(cor, "#000000")
    ? "#ffffff"
    : "#000000";
}

function contrasteMinimo(cor: string, fundos: string[]): number {
  return Math.min(...fundos.map((fundo) => contraste(cor, fundo)));
}

// Mantém matiz e saturação do HSL, modificando somente a luminosidade.
// Isso evita que azul, verde, vermelho etc. virem tons pastel acinzentados.
function preservarSaturacao(cor: string) {
  const canais = rgb(cor).map((canal) => canal / 255);
  const menor = Math.min(...canais);
  const maior = Math.max(...canais);
  const amplitude = maior - menor;
  const luz = (maior + menor) / 2;
  const saturacao =
    amplitude === 0 ? 0 : amplitude / (1 - Math.abs(2 * luz - 1));
  const proporcoes = canais.map((canal) =>
    amplitude === 0 ? 0 : (canal - menor) / amplitude
  );

  function comLuminosidade(valor: number): string {
    const l = Math.max(0, Math.min(1, valor));
    const croma = (1 - Math.abs(2 * l - 1)) * saturacao;
    const minimo = l - croma / 2;

    return (
      "#" +
      proporcoes
        .map((proporcao) => {
          const canal = Math.max(
            0,
            Math.min(255, Math.round((minimo + proporcao * croma) * 255))
          );
          return canal.toString(16).padStart(2, "0");
        })
        .join("")
    );
  }

  return { luz, comLuminosidade };
}

// Cores automáticas recebem contraste adicional. A cor aprovada manualmente
// permanece exatamente como cadastrada quando já tem contraste de 4.5:1.
function destaqueLegivel(
  cor: string,
  fundos: string[],
  automatico: boolean
): string {
  const meta = automatico ? 5.8 : 4.5;
  const inicial = contrasteMinimo(cor, fundos);
  if (inicial >= meta) return cor;

  const { luz, comLuminosidade } = preservarSaturacao(cor);
  let melhor = cor;
  let melhorContraste = inicial;
  let primeiraLegivel = inicial >= 4.5 ? cor : undefined;

  // Busca a cor mais próxima pela luminosidade, preservando o matiz.
  // Testa ambos os sentidos para também suportar superfícies customizadas.
  for (let passo = 1; passo <= 200; passo++) {
    const distancia = passo / 200;
    const candidatos = [
      comLuminosidade(luz + distancia),
      comLuminosidade(luz - distancia),
    ]
      .map((valor) => ({ valor, contraste: contrasteMinimo(valor, fundos) }))
      .sort((a, b) => b.contraste - a.contraste);

    for (const candidato of candidatos) {
      if (candidato.contraste > melhorContraste) {
        melhor = candidato.valor;
        melhorContraste = candidato.contraste;
      }
      if (!primeiraLegivel && candidato.contraste >= 4.5)
        primeiraLegivel = candidato.valor;
      if (candidato.contraste >= meta) return candidato.valor;
    }
  }

  // Se a meta extra não for possível em todos os fundos, preserva a primeira
  // alternativa legível. Se nenhum atingir 4.5:1, retorna a melhor encontrada
  // e o aviso de contraste existente continua aparecendo no painel.
  return primeiraLegivel ?? melhor;
}

export function resolverModoDark(
  empresa: Pick<Empresa, "identidadeVisual" | "modoDark">
) {
  const tema = obterModoDark(empresa.modoDark);
  const primary = tema.herdarCores
    ? corValida(empresa.identidadeVisual.primary, tema.primary)
    : tema.primary;
  const primaryHover = tema.herdarCores
    ? corValida(empresa.identidadeVisual.primaryHover, tema.primaryHover)
    : tema.primaryHover;
  const secondary = tema.herdarCores
    ? corValida(empresa.identidadeVisual.secondary, tema.secondary)
    : tema.secondary;
  const fundos = [tema.background, tema.surface, tema.raised];
  const destaque = destaqueLegivel(
    tema.herdarCores ? primary : tema.destaque,
    fundos,
    tema.herdarCores
  );
  const textoBotao = textoSobre(primary);
  const textoHover = textoSobre(primaryHover);
  // A faixa promocional tem texto único. Aproxima a segunda cor da primeira
  // quando necessário para que o texto continue legível ao longo do degradê.
  let fimDegrade = primary;
  for (let p = 0; p <= 100; p++) {
    const candidato = misturar(secondary, primary, p / 100);
    if (
      Array.from({ length: 21 }, (_, i) =>
        contraste(misturar(primary, candidato, i / 20), textoBotao)
      ).every((c) => c >= 4.5)
    ) {
      fimDegrade = candidato;
      break;
    }
  }
  const avisos: string[] = [];
  if (contrasteMinimo(tema.foreground, fundos) < 4.5)
    avisos.push(
      "O texto principal tem pouco contraste com pelo menos um dos fundos."
    );
  if (contrasteMinimo(tema.muted, fundos) < 4.5)
    avisos.push(
      "O texto secundário tem pouco contraste com pelo menos um dos fundos."
    );
  if (contrasteMinimo(destaque, fundos) < 4.5)
    avisos.push(
      "Os fundos escolhidos têm luminosidades muito diferentes. Ajuste-os para melhorar a leitura dos destaques."
    );
  return {
    ...tema,
    primary,
    primaryHover,
    secondary,
    destaque,
    textoBotao,
    textoHover,
    textoDestaque: textoSobre(destaque),
    fimDegrade,
    avisos,
  };
}

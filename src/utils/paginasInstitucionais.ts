import type { Empresa, PaginasInstitucionais } from "../types/Empresa";

export type TipoPaginaInstitucional = keyof PaginasInstitucionais;

export const paginasInstitucionais = [
  { chave: "sobre", titulo: "Sobre a empresa", rota: "/sobre" },
  { chave: "privacidade", titulo: "Política de privacidade", rota: "/privacidade" },
  { chave: "termos", titulo: "Termos de uso", rota: "/termos" },
] as const;

export function conteudoPadrao(tipo: TipoPaginaInstitucional, empresa: Empresa): string {
  switch (tipo) {
    case "sobre":
      return [
        "## Quem somos",
        empresa.descricao.trim() || `Conheça a ${empresa.nome} e explore nosso catálogo.`,
        empresa.segmento.trim() ? `Segmento comercial: ${empresa.segmento}.` : "",
        "## Nosso catálogo",
        "Conheça os produtos disponíveis e consulte nossa equipe para saber mais sobre serviços, condições e disponibilidade.",
      ].filter(Boolean).join("\n\n");
    case "privacidade":
      return [
        "## Sobre esta página",
        `Esta página apresenta um modelo inicial de informações sobre privacidade de ${empresa.nome}. A versão definitiva depende das integrações e dos procedimentos adotados pela empresa.`,
        "## Informações fornecidas",
        "Ao utilizar recursos de cadastro, conta ou solicitação de pedido, você poderá fornecer dados de identificação, contato e informações relacionadas aos produtos escolhidos.",
        "## Uso das informações",
        "Essas informações podem ser utilizadas para identificar o cliente, organizar solicitações, responder mensagens e dar continuidade ao atendimento.",
        "## Armazenamento e serviços externos",
        "Recursos do catálogo podem armazenar preferências e informações localmente no navegador. Quando uma conversa é aberta pelo WhatsApp ou outro serviço externo, esse serviço possui suas próprias condições de uso e privacidade.",
        "## Dúvidas sobre seus dados",
        "Entre em contato com a empresa pelos canais indicados nesta página para obter informações sobre o tratamento dos seus dados ou solicitar atendimento relacionado à privacidade.",
      ].join("\n\n");
    case "termos":
      return [
        "## Utilização do catálogo",
        `O catálogo de ${empresa.nome} é destinado à consulta de produtos e à comunicação com a empresa. As funcionalidades disponíveis podem variar conforme as configurações do catálogo.`,
        "## Produtos, preços e disponibilidade",
        "Imagens, descrições, preços e condições de pagamento devem ser conferidos com a empresa. A disponibilidade e as condições aplicáveis ao pedido serão confirmadas no atendimento.",
        "## Solicitações de pedido",
        "Quando disponível, o carrinho organiza os itens selecionados. O envio de uma solicitação não realiza pagamento ou conclusão automática da compra. A empresa deverá confirmar os detalhes do pedido.",
        "## Conta e informações de contato",
        "Ao utilizar uma conta, mantenha os dados de contato atualizados e não compartilhe sua senha com terceiros.",
        "## Entrega, retirada e atendimento",
        "Consulte a empresa para confirmar modalidades de recebimento, prazos, valores e demais condições do atendimento.",
      ].join("\n\n");
  }
}

export function obterConteudoInstitucional(tipo: TipoPaginaInstitucional, empresa: Empresa): string {
  const personalizado = empresa.paginasInstitucionais?.[tipo];
  return typeof personalizado === "string" && personalizado.trim()
    ? personalizado.trim()
    : conteudoPadrao(tipo, empresa);
}

export function separarBlocos(texto: string): { tipo: "titulo" | "paragrafo"; texto: string }[] {
  const blocos: { tipo: "titulo" | "paragrafo"; texto: string }[] = [];
  let paragrafo: string[] = [];

  function finalizarParagrafo() {
    if (paragrafo.length) blocos.push({ tipo: "paragrafo", texto: paragrafo.join("\n") });
    paragrafo = [];
  }

  for (const linha of texto.replace(/\r\n?/g, "\n").split("\n")) {
    const titulo = /^##\s+(.+)$/.exec(linha.trim());
    if (titulo) {
      finalizarParagrafo();
      blocos.push({ tipo: "titulo", texto: titulo[1] });
    } else if (!linha.trim()) {
      finalizarParagrafo();
    } else {
      paragrafo.push(linha.trim());
    }
  }

  finalizarParagrafo();
  return blocos;
}

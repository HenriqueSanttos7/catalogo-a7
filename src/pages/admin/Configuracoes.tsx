import { useState } from "react";
import { Save, RotateCcw, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import UploadImagem from "../../components/admin/UploadImagem";
import EditorPaginasInstitucionais from "../../components/admin/EditorPaginasInstitucionais";
import ConfiguracaoModoDarkPainel from "../../components/admin/ConfiguracaoModoDark";
import { useEmpresaStore } from "../../stores/empresaStore";
import { empresa as empresaPadrao } from "../../mocks/empresa";
import type { Empresa, ConfiguracaoCards } from "../../types/Empresa";
import { obterConfiguracaoCards } from "../../utils/configuracaoCards";

type Secao =
  | "geral"
  | "empresa"
  | "aparencia"
  | "funcionalidades"
  | "pagamentos"
  | "entrega";

// Apenas os campos da seção aberta podem ser salvos ou restaurados.
function aplicarSecao(base: Empresa, origem: Empresa, secao: Secao): Empresa {
  switch (secao) {
    case "empresa":
      return {
        ...base,
        nome: origem.nome,
        descricao: origem.descricao,
        segmento: origem.segmento,
        modalidade: origem.modalidade,
        logo: origem.logo,
        telefone: origem.telefone,
        whatsapp: origem.whatsapp,
        email: origem.email,
        endereco: origem.endereco,
        horarioFuncionamento: origem.horarioFuncionamento,
        redesSociais: origem.redesSociais,
        paginasInstitucionais: origem.paginasInstitucionais,
      };
    case "aparencia":
      return {
        ...base,
        identidadeVisual: origem.identidadeVisual,
        cardsProduto: origem.cardsProduto,
        modoDark: origem.modoDark,
      };
    case "funcionalidades":
      return { ...base, funcionalidades: origem.funcionalidades };
    case "pagamentos":
      return { ...base, formasPagamento: origem.formasPagamento };
    case "entrega":
      return {
        ...base,
        permiteEntrega: origem.permiteEntrega,
        permiteRetirada: origem.permiteRetirada,
        frete: origem.frete,
      };
    default:
      return base;
  }
}

interface ConfiguracoesProps {
  secao?: Secao;
}

const titulos: Record<Secao, string> = {
  geral: "Visão geral",
  empresa: "Minha empresa",
  aparencia: "Aparência",
  funcionalidades: "Funcionalidades",
  pagamentos: "Formas de pagamento",
  entrega: "Entrega e frete",
};

const classeInput =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary";

const cores = [
  { chave: "primary", nome: "Cor primária" },
  { chave: "primaryHover", nome: "Cor primária hover" },
  { chave: "secondary", nome: "Cor secundária" },
  { chave: "background", nome: "Cor de fundo" },
  { chave: "foreground", nome: "Cor dos textos" },
] as const;

const camposCard: {
  chave: keyof ConfiguracaoCards;
  nome: string;
  descricao: string;
  dependePreco?: boolean;
}[] = [
  {
    chave: "marca",
    nome: "Marca",
    descricao: "Identificação do fabricante ou marca.",
  },
  {
    chave: "codigo",
    nome: "Código do produto",
    descricao: "Código de referência do item.",
  },
  {
    chave: "estoque",
    nome: "Disponibilidade em estoque",
    descricao: "Exibe disponível ou indisponível, sem informar quantidade.",
  },
  {
    chave: "preco",
    nome: "Preço principal",
    descricao: "Mostra o preço nos cards do catálogo.",
  },
  {
    chave: "precoAntigo",
    nome: "Preço anterior",
    descricao: "Mostra o valor riscado quando existir desconto.",
    dependePreco: true,
  },
  {
    chave: "formaPagamento",
    nome: "Forma de pagamento",
    descricao: "Ex.: no PIX, à vista.",
    dependePreco: true,
  },
  {
    chave: "crediario",
    nome: "Preço no crediário",
    descricao: "Exibe o valor adicional quando cadastrado.",
    dependePreco: true,
  },
  {
    chave: "promocaoSite",
    nome: "Faixa de oferta exclusiva",
    descricao: "Exibe a faixa dos produtos promocionais.",
  },
];

const funcionalidades = [
  {
    chave: "exibirPrecos",
    nome: "Exibir preços",
    descricao: "Mostrar os valores dos produtos.",
  },
  {
    chave: "carrinho",
    nome: "Carrinho de compras",
    descricao: "Permitir adicionar produtos ao carrinho.",
  },
  {
    chave: "favoritos",
    nome: "Favoritos",
    descricao: "Permitir salvar produtos preferidos após entrar na conta.",
  },
  {
    chave: "pedidosWhatsApp",
    nome: "Pedidos pelo WhatsApp",
    descricao: "Habilitar o envio de solicitações por clientes autenticados.",
  },
  {
    chave: "novidades",
    nome: "Novidades",
    descricao: "Exibir produtos recém-adicionados.",
  },
  {
    chave: "destaques",
    nome: "Destaques",
    descricao: "Exibir produtos em destaque.",
  },
  {
    chave: "login",
    nome: "Login do cliente",
    descricao: "Habilitar acesso à conta do cliente.",
  },
] as const;

export default function Configuracoes({ secao = "geral" }: ConfiguracoesProps) {
  const configuracoes = useEmpresaStore((state) => state.configuracoes);

  const salvarConfiguracoes = useEmpresaStore(
    (state) => state.salvarConfiguracoes
  );

  const [dados, setDados] = useState(configuracoes);

  const [novoPagamento, setNovoPagamento] = useState("");
  const card = obterConfiguracaoCards(dados.cardsProduto);
  const mostraPrecoCard = dados.funcionalidades.exibirPrecos && card.preco;

  const alterado =
    JSON.stringify(aplicarSecao(configuracoes, dados, secao)) !==
    JSON.stringify(configuracoes);

  function salvar() {
    const novas = aplicarSecao(
      useEmpresaStore.getState().configuracoes,
      dados,
      secao
    );
    if (!novas.nome.trim()) {
      toast.warning("Informe o nome da empresa.");
      return;
    }

    if (
      novas.funcionalidades.pedidosWhatsApp &&
      !/^\d{12,15}$/.test(novas.whatsapp)
    ) {
      toast.warning("Configure um WhatsApp válido.");
      return;
    }

    if (
      novas.funcionalidades.pedidosWhatsApp &&
      !novas.permiteEntrega &&
      !novas.permiteRetirada
    ) {
      toast.warning("Habilite entrega ou retirada.");
      return;
    }

    if (
      novas.funcionalidades.pedidosWhatsApp &&
      novas.formasPagamento.length === 0
    ) {
      toast.warning("Configure uma forma de pagamento.");
      return;
    }

    if (
      novas.funcionalidades.pedidosWhatsApp &&
      !novas.funcionalidades.carrinho
    ) {
      toast.warning("Habilite o carrinho para utilizar pedidos pelo WhatsApp.");
      return;
    }

    if (
      secao === "funcionalidades" &&
      !novas.funcionalidades.login &&
      (novas.funcionalidades.favoritos || novas.funcionalidades.pedidosWhatsApp)
    ) {
      toast.warning(
        "Habilite o login para utilizar favoritos e pedidos pelo WhatsApp."
      );
      return;
    }

    salvarConfiguracoes(novas);
    setDados(novas);

    toast.success("Configurações salvas com sucesso!");
  }

  return (
    <section className="space-y-6">
      {/* TÍTULO */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          {titulos[secao]}
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Gerencie as configurações do seu catálogo.
        </p>
      </div>

      {/* VISÃO GERAL */}
      {secao === "geral" && (
        <div className="grid gap-4 md:grid-cols-2">
          {[
            ["Empresa", configuracoes.nome],
            ["Modalidade", configuracoes.modalidade],
            [
              "Carrinho",
              configuracoes.funcionalidades.carrinho
                ? "Habilitado"
                : "Desabilitado",
            ],
            [
              "Pedidos pelo WhatsApp",
              configuracoes.funcionalidades.pedidosWhatsApp
                ? "Habilitado"
                : "Desabilitado",
            ],
          ].map(([titulo, valor]) => (
            <div
              key={titulo}
              className="rounded-2xl border border-gray-200 bg-white p-6"
            >
              <p className="text-sm text-gray-500">{titulo}</p>

              <p className="mt-3 text-xl font-semibold text-primary">{valor}</p>
            </div>
          ))}

          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium text-primary"
          >
            <ExternalLink size={18} />
            Visualizar catálogo
          </Link>
        </div>
      )}

      {/* MINHA EMPRESA */}
      {secao === "empresa" && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6">
            <div>
              <h2 className="font-semibold">Dados da empresa</h2>
              <p className="mt-1 text-xs text-gray-500">
                Informações exibidas no catálogo e na visão geral.
              </p>
            </div>

            {(
              [
                ["nome", "Nome da Empresa"],
                ["segmento", "Segmento Comercial"],
                ["descricao", "Descrição"],
              ] as const
            ).map(([chave, nome]) => (
              <label
                key={chave}
                className="block space-y-2"
              >
                <span className="text-sm font-medium">{nome}</span>

                {chave === "descricao" ? (
                  <textarea
                    rows={3}
                    value={dados[chave]}
                    onChange={(e) =>
                      setDados({
                        ...dados,
                        [chave]: e.target.value,
                      })
                    }
                    className={classeInput}
                  />
                ) : (
                  <input
                    value={dados[chave]}
                    onChange={(e) =>
                      setDados({
                        ...dados,
                        [chave]: e.target.value,
                      })
                    }
                    className={classeInput}
                  />
                )}
              </label>
            ))}

            <label className="block space-y-2">
              <span className="text-sm font-medium">Modalidade</span>

              <select
                value={dados.modalidade}
                onChange={(e) =>
                  setDados({
                    ...dados,
                    modalidade: e.target.value as typeof dados.modalidade,
                  })
                }
                className={classeInput}
              >
                <option value="catalogo">Catálogo</option>
                <option value="orcamento">Orçamento</option>
                <option value="cardapio">Cardápio digital</option>
              </select>
            </label>

            <div className="border-t border-gray-100 pt-6">
              <h2 className="font-semibold">Contato e localização</h2>
              <div className="mt-4 grid gap-5 md:grid-cols-2">
                {(
                  [
                    ["telefone", "Telefone"],
                    ["whatsapp", "WhatsApp com DDI e DDD"],
                    ["email", "E-mail"],
                  ] as const
                ).map(([chave, nome]) => (
                  <label
                    key={chave}
                    className="block space-y-2"
                  >
                    <span className="text-sm font-medium">{nome}</span>

                    <input
                      type={chave === "email" ? "email" : "text"}
                      value={dados[chave]}
                      onChange={(e) =>
                        setDados({
                          ...dados,
                          [chave]:
                            chave === "whatsapp"
                              ? e.target.value.replace(/\D/g, "")
                              : e.target.value,
                        })
                      }
                      className={classeInput}
                    />
                  </label>
                ))}

                <label className="block space-y-2 md:col-span-2">
                  <span className="text-sm font-medium">Endereço</span>

                  <textarea
                    rows={4}
                    value={dados.endereco}
                    onChange={(e) =>
                      setDados({
                        ...dados,
                        endereco: e.target.value,
                      })
                    }
                    className={classeInput}
                  />
                </label>

                <label className="block space-y-2 md:col-span-2">
                  <span className="text-sm font-medium">
                    Horário de funcionamento
                  </span>

                  <textarea
                    rows={3}
                    value={dados.horarioFuncionamento}
                    onChange={(e) =>
                      setDados({
                        ...dados,
                        horarioFuncionamento: e.target.value,
                      })
                    }
                    className={classeInput}
                  />
                </label>

                <div className="space-y-4 border-t border-gray-100 pt-5 md:col-span-2">
                  <div>
                    <h3 className="text-sm font-semibold">Redes sociais</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Informe o link completo ou o nome de usuário sem @.
                    </p>
                  </div>

                  {(["instagram", "facebook"] as const).map((rede) => (
                    <label
                      key={rede}
                      className="block space-y-2"
                    >
                      <span className="text-sm font-medium capitalize">
                        {rede}
                      </span>

                      <input
                        type="text"
                        value={dados.redesSociais[rede] ?? ""}
                        onChange={(e) =>
                          setDados({
                            ...dados,
                            redesSociais: {
                              ...dados.redesSociais,
                              [rede]: e.target.value,
                            },
                          })
                        }
                        placeholder={
                          rede === "instagram"
                            ? "instagram.com/suaempresa ou suaempresa"
                            : "facebook.com/suaempresa ou suaempresa"
                        }
                        className={classeInput}
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 self-start">
            <div>
              <h2 className="font-semibold">Logomarca da empresa</h2>
              <p className="mt-1 text-xs text-gray-500">
                Também utilizada como ícone da aba do navegador.
              </p>
            </div>

            <UploadImagem
              titulo="Logomarca"
              valor={dados.logo}
              tamanhoMaximo={10}
              limiteKB={150}
              onChange={(logo) =>
                setDados((anterior) => ({
                  ...anterior,
                  logo,
                }))
              }
            />

            {dados.logo && (
              <div className="flex min-h-36 items-center justify-center rounded-xl border border-gray-100 bg-gray-50 p-6">
                <img
                  src={dados.logo}
                  alt={dados.nome || "Logomarca da empresa"}
                  className="max-h-24 max-w-full object-contain"
                />
              </div>
            )}
          </div>

          <EditorPaginasInstitucionais
            dados={dados}
            onChange={(tipo, texto) =>
              setDados((anterior) => {
                const paginas = { ...anterior.paginasInstitucionais };
                if (texto === undefined) delete paginas[tipo];
                else paginas[tipo] = texto;
                return { ...anterior, paginasInstitucionais: paginas };
              })
            }
          />
        </div>
      )}

      {/* APARÊNCIA */}
      {secao === "aparencia" && (
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="font-semibold">Identidade visual — tema claro</h2>

            {cores.map((cor) => (
              <label
                key={cor.chave}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-sm">{cor.nome}</span>

                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={dados.identidadeVisual[cor.chave]}
                    onChange={(e) =>
                      setDados({
                        ...dados,
                        identidadeVisual: {
                          ...dados.identidadeVisual,
                          [cor.chave]: e.target.value,
                        },
                      })
                    }
                    className="h-10 w-12 cursor-pointer rounded-lg border border-gray-200 bg-white p-1"
                  />

                  <span className="w-18 font-mono text-xs text-gray-500">
                    {dados.identidadeVisual[cor.chave].toUpperCase()}
                  </span>
                </div>
              </label>
            ))}
          </div>

          {/* CONFIGURAÇÕES DOS CARDS — somente listagens */}
          <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 xl:col-span-2 xl:row-start-2">
            <div>
              <h2 className="font-semibold">Cards de produtos</h2>
              <p className="mt-1 text-sm text-gray-500">
                Escolha as informações exibidas nas vitrines, categorias e
                demais listagens. A página de detalhes mantém suas informações
                atuais.
              </p>
            </div>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div className="divide-y divide-gray-100">
                {camposCard.map((campo) => {
                  const bloqueado = Boolean(
                    campo.dependePreco && !mostraPrecoCard
                  );
                  return (
                    <div
                      key={campo.chave}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className={bloqueado ? "opacity-50" : ""}>
                        <p className="text-sm font-medium">{campo.nome}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {campo.descricao}
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-label={campo.nome}
                        aria-checked={bloqueado ? false : card[campo.chave]}
                        disabled={bloqueado}
                        onClick={() =>
                          setDados((anterior) => ({
                            ...anterior,
                            cardsProduto: {
                              ...obterConfiguracaoCards(anterior.cardsProduto),
                              [campo.chave]: !obterConfiguracaoCards(
                                anterior.cardsProduto
                              )[campo.chave],
                            },
                          }))
                        }
                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-40 ${!bloqueado && card[campo.chave] ? "bg-primary" : "bg-gray-300"}`}
                      >
                        <span
                          className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${!bloqueado && card[campo.chave] ? "translate-x-5" : "translate-x-0"}`}
                        />
                      </button>
                    </div>
                  );
                })}
                {!dados.funcionalidades.exibirPrecos && (
                  <p className="pt-3 text-xs text-amber-700">
                    Os preços estão desativados globalmente em Funcionalidades.
                    Ative-os lá para exibir valores.
                  </p>
                )}
              </div>
              <aside className="space-y-2 rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-medium text-gray-500">
                  Prévia das informações
                </p>
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                  {card.promocaoSite && (
                    <p
                      style={{
                        backgroundColor: dados.identidadeVisual.primary,
                      }}
                      className="px-2 py-2 text-center text-xs font-bold text-white"
                    >
                      OFERTA EXCLUSIVA SITE
                    </p>
                  )}
                  <div className="space-y-2 p-4">
                    {(card.marca || card.codigo) && (
                      <p className="text-xs uppercase text-gray-400">
                        {[
                          card.marca ? "Marca exemplo" : "",
                          card.codigo ? "Cód. 000123" : "",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                    <h3 className="font-medium">Produto demonstrativo</h3>
                    {card.estoque && (
                      <p className="text-xs text-green-600">
                        Disponível em estoque
                      </p>
                    )}
                    {mostraPrecoCard && (
                      <>
                        {card.precoAntigo && (
                          <p className="text-xs text-gray-400">
                            De: <span className="line-through">R$ 159,90</span>
                          </p>
                        )}
                        <p
                          style={{ color: dados.identidadeVisual.primary }}
                          className="text-xl font-bold"
                        >
                          R$ 149,90{" "}
                          {card.formaPagamento && (
                            <span className="text-xs font-medium text-gray-500">
                              no PIX
                            </span>
                          )}
                        </p>
                        {card.crediario && (
                          <p className="text-xs text-gray-500">
                            R$ 169,90 no crediário
                          </p>
                        )}
                      </>
                    )}
                    {dados.funcionalidades.carrinho && (
                      <div
                        style={{
                          backgroundColor: dados.identidadeVisual.primary,
                        }}
                        className="rounded-lg p-3 text-center text-sm font-medium text-white"
                      >
                        Adicionar
                      </div>
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </div>

          {/* PRÉVIA EM TEMPO REAL */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold">
              Pré-visualização do tema claro
            </h2>

            <div
              style={{
                backgroundColor: dados.identidadeVisual.background,
                color: dados.identidadeVisual.foreground,
              }}
              className="space-y-4 rounded-xl p-5"
            >
              <div className="rounded-xl bg-white p-4">
                <img
                  src={dados.logo}
                  alt={dados.nome}
                  className="mb-3 h-10 w-auto object-contain"
                />

                <h3 className="text-lg font-semibold">{dados.nome}</h3>
              </div>

              <div className="rounded-xl bg-white p-5">
                <p className="text-sm">Produto demonstrativo</p>

                <p
                  style={{
                    color: dados.identidadeVisual.primary,
                  }}
                  className="my-4 text-2xl font-bold"
                >
                  R$ 149,90
                </p>

                <div
                  style={{
                    backgroundColor: dados.identidadeVisual.primary,
                  }}
                  className="rounded-xl p-3 text-center text-sm font-medium text-white"
                >
                  Adicionar ao carrinho
                </div>
              </div>
            </div>
          </div>

          <ConfiguracaoModoDarkPainel
            dados={dados}
            onChange={(modoDark) =>
              setDados((anterior) => ({ ...anterior, modoDark }))
            }
          />
        </div>
      )}

      {/* FUNCIONALIDADES */}
      {secao === "funcionalidades" && (
        <div className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white px-6">
          {funcionalidades.map((item) => (
            <div
              key={item.chave}
              className="flex items-center justify-between gap-4 py-5"
            >
              <div>
                <h3 className="text-sm font-semibold">{item.nome}</h3>

                <p className="mt-1 text-xs text-gray-500">{item.descricao}</p>
              </div>

              <button
                type="button"
                role="switch"
                aria-label={item.nome}
                aria-checked={dados.funcionalidades[item.chave]}
                onClick={() =>
                  setDados({
                    ...dados,
                    funcionalidades: {
                      ...dados.funcionalidades,
                      [item.chave]: !dados.funcionalidades[item.chave],
                    },
                  })
                }
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${dados.funcionalidades[item.chave] ? "bg-primary" : "bg-gray-300"}`}
              >
                <span
                  className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${dados.funcionalidades[item.chave] ? "translate-x-5" : "translate-x-0"}`}
                />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* PAGAMENTOS */}
      {secao === "pagamentos" && (
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
          {dados.formasPagamento.map((forma) => (
            <div
              key={forma}
              className="flex items-center justify-between rounded-xl border border-gray-200 p-4"
            >
              <span className="text-sm">{forma}</span>

              <button
                type="button"
                className="text-xs text-red-500"
                onClick={() =>
                  setDados({
                    ...dados,
                    formasPagamento: dados.formasPagamento.filter(
                      (item) => item !== forma
                    ),
                  })
                }
              >
                Remover
              </button>
            </div>
          ))}

          <div className="flex gap-2">
            <input
              value={novoPagamento}
              onChange={(e) => setNovoPagamento(e.target.value)}
              placeholder="Nova forma de pagamento"
              className={classeInput}
            />

            <button
              type="button"
              className="rounded-xl bg-primary px-4 text-sm text-white"
              onClick={() => {
                const forma = novoPagamento.trim();

                if (!forma || dados.formasPagamento.includes(forma)) return;

                setDados({
                  ...dados,
                  formasPagamento: [...dados.formasPagamento, forma],
                });

                setNovoPagamento("");
              }}
            >
              Adicionar
            </button>
          </div>
        </div>
      )}

      {/* ENTREGA E FRETE */}
      {secao === "entrega" && (
        <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6">
          {(
            [
              ["permiteEntrega", "Permitir entrega"],
              ["permiteRetirada", "Permitir retirada"],
            ] as const
          ).map(([chave, nome]) => (
            <label
              key={chave}
              className="flex items-center gap-3 text-sm"
            >
              <input
                type="checkbox"
                checked={dados[chave]}
                onChange={(e) =>
                  setDados({
                    ...dados,
                    [chave]: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-primary"
              />

              {nome}
            </label>
          ))}

          {(
            [
              ["exibirAviso", "Exibir aviso de frete"],
              ["freteGratis", "Oferecer frete grátis"],
            ] as const
          ).map(([chave, nome]) => (
            <label
              key={chave}
              className="flex items-center gap-3 text-sm"
            >
              <input
                type="checkbox"
                checked={dados.frete[chave]}
                onChange={(e) =>
                  setDados({
                    ...dados,
                    frete: {
                      ...dados.frete,
                      [chave]: e.target.checked,
                    },
                  })
                }
                className="h-4 w-4 accent-primary"
              />

              {nome}
            </label>
          ))}

          <label className="block space-y-2">
            <span className="text-sm font-medium">
              Valor mínimo para frete grátis
            </span>

            <input
              type="number"
              min={0}
              step="0.01"
              value={dados.frete.valorMinimo}
              onChange={(e) =>
                setDados({
                  ...dados,
                  frete: {
                    ...dados.frete,
                    valorMinimo: Math.max(0, Number(e.target.value)),
                  },
                })
              }
              className={classeInput}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium">Mensagem de frete</span>

            <input
              value={dados.frete.mensagem}
              onChange={(e) =>
                setDados({
                  ...dados,
                  frete: {
                    ...dados.frete,
                    mensagem: e.target.value,
                  },
                })
              }
              className={classeInput}
            />
          </label>
        </div>
      )}

      {/* AÇÕES */}
      {secao !== "geral" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm("Restaurar as configurações padrão desta seção?")
              ) {
                setDados((anterior) =>
                  aplicarSecao(anterior, empresaPadrao, secao)
                );
              }
            }}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-500"
          >
            <RotateCcw size={17} />
            Restaurar padrão
          </button>

          <button
            type="button"
            disabled={!alterado}
            onClick={salvar}
            className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-40"
          >
            <Save size={18} />
            Salvar alterações
          </button>
        </div>
      )}
    </section>
  );
}

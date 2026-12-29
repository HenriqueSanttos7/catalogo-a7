import { useMemo, useState } from "react";
import {
  Boxes,
  CheckCircle2,
  PackageX,
  EyeOff,
  MessageCircle,
  Save,
  RotateCcw,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { useEmpresaStore } from "../../stores/empresaStore";
import { useProdutosStore } from "../../stores/produtosStore";
import { useCategoriasStore } from "../../stores/categoriasStore";
import { useAcessoAdmin } from "../../hooks/useAcessoAdmin";
import type { ConfiguracaoEstoque } from "../../types/Empresa";
import {
  disponivelParaVenda,
  estoquePadrao,
  obterConfiguracaoEstoque,
  produtoPublicado,
  textoEstoque,
} from "../../utils/politicaEstoque";

const input =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary";

function Opcao({
  id,
  titulo,
  descricao,
  marcado,
  aoMudar,
  desabilitado = false,
}: {
  id: string;
  titulo: string;
  descricao: string;
  marcado: boolean;
  aoMudar: (valor: boolean) => void;
  desabilitado?: boolean;
}) {
  return (
    <label
      htmlFor={id}
      className={`flex items-start justify-between gap-4 ${desabilitado ? "opacity-50" : ""}`}
    >
      <span className="min-w-0">
        <span className="block text-sm font-medium">{titulo}</span>
        <span className="mt-1 block text-xs leading-relaxed text-gray-500">
          {descricao}
        </span>
      </span>
      <input
        id={id}
        type="checkbox"
        checked={marcado}
        disabled={desabilitado}
        onChange={(e) => aoMudar(e.target.checked)}
        className="mt-1 h-5 w-5 shrink-0 accent-primary"
      />
    </label>
  );
}

export default function EstoqueAdmin() {
  const empresa = useEmpresaStore((s) => s.configuracoes);
  const produtos = useProdutosStore((s) => s.produtos);
  const categorias = useCategoriasStore((s) => s.categorias);
  const { pode } = useAcessoAdmin();
  const [dados, setDados] = useState(() =>
    obterConfiguracaoEstoque(empresa.estoque)
  );
  const [erro, setErro] = useState("");
  const config = obterConfiguracaoEstoque(dados);
  const alterado =
    JSON.stringify(dados) !==
    JSON.stringify(obterConfiguracaoEstoque(empresa.estoque));
  const whatsappValido = /^\d{12,15}$/.test(empresa.whatsapp.trim());
  const precisaWhatsapp =
    !config.ocultarIndisponiveis && config.acaoIndisponivel !== "bloquear";
  const publicados = useMemo(() => {
    const ativos = new Set(
      categorias.filter((c) => c.ativo).map((c) => c.slug)
    );
    return produtos.filter((p) => produtoPublicado(p, ativos));
  }, [produtos, categorias]);
  const disponiveis = publicados.filter(disponivelParaVenda).length;
  const indisponiveis = publicados.length - disponiveis;
  const amostra = publicados.find(disponivelParaVenda);
  const exemplo = amostra
    ? { ...amostra, estoque: 8 }
    : {
        id: 0,
        codigo: "EXEMPLO",
        nome: "Produto de exemplo",
        marca: "",
        descricao: "",
        categoria: "",
        preco: 0,
        estoque: 8,
        imagem: "",
        destaque: false,
      };

  function alterar<K extends keyof ConfiguracaoEstoque>(
    campo: K,
    valor: ConfiguracaoEstoque[K]
  ) {
    setDados((s) => ({ ...s, [campo]: valor }));
    setErro("");
  }

  function salvar() {
    if (!pode("configurar_estoque")) return;
    const store = useEmpresaStore.getState();
    const anterior = store.configuracoes;
    if (precisaWhatsapp && !/^\d{12,15}$/.test(anterior.whatsapp.trim())) {
      setErro(
        "Configure o WhatsApp da empresa antes de habilitar consultas e orçamentos."
      );
      return;
    }
    try {
      store.salvarConfiguracoes({ ...anterior, estoque: config });
      setDados(config);
      setErro("");
      toast.success("Configurações de estoque salvas!");
    } catch {
      try {
        store.salvarConfiguracoes(anterior);
      } catch {
        /* armazenamento indisponível */
      }
      setErro("Não foi possível salvar. Verifique o armazenamento local.");
    }
  }

  if (!pode("configurar_estoque"))
    return <p className="text-sm text-gray-500">Acesso restrito.</p>;

  return (
    <section className="min-w-0 space-y-6">
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-primary/10 p-3 text-primary">
          <Boxes size={24} />
        </span>
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">
            Configurações de estoque
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Defina como os produtos disponíveis e indisponíveis aparecem no
            catálogo.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {[
          {
            nome: "Disponíveis",
            valor: disponiveis,
            Icone: CheckCircle2,
            cor: "text-green-600",
          },
          {
            nome: "Indisponíveis",
            valor: indisponiveis,
            Icone: PackageX,
            cor: "text-amber-600",
          },
          {
            nome: "Ocultos pela regra",
            valor: config.ocultarIndisponiveis ? indisponiveis : 0,
            Icone: EyeOff,
            cor: "text-primary",
          },
        ].map(({ nome, valor, Icone, cor }) => (
          <div
            key={nome}
            className="rounded-2xl border border-gray-200 bg-white p-4"
          >
            <Icone
              size={21}
              className={cor}
              aria-hidden="true"
            />
            <p className="mt-3 text-2xl font-semibold tabular-nums">
              {valor.toLocaleString("pt-BR")}
            </p>
            <p className="mt-1 text-xs text-gray-500">{nome}</p>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="font-semibold">Exibição no catálogo</h2>
            <Opcao
              id="ocultar-indisponiveis"
              titulo="Ocultar produtos indisponíveis"
              descricao="Não exibe itens sem estoque ou com venda desabilitada. Os cadastros continuam no painel administrativo."
              marcado={dados.ocultarIndisponiveis}
              aoMudar={(v) => alterar("ocultarIndisponiveis", v)}
            />
            <div className="border-t border-gray-100 pt-4">
              <Opcao
                id="indisponiveis-final"
                titulo="Indisponíveis no final"
                descricao="Dentro de cada grupo, conserva a ordenação escolhida pelo cliente."
                marcado={dados.indisponiveisNoFinal}
                aoMudar={(v) => alterar("indisponiveisNoFinal", v)}
                desabilitado={dados.ocultarIndisponiveis}
              />
            </div>
            <div className="border-t border-gray-100 pt-4">
              <Opcao
                id="quantidade-estoque"
                titulo="Mostrar quantidade disponível"
                descricao="Desativado: mostra apenas se há disponibilidade. Respeita a configuração de estoque nos cards."
                marcado={dados.exibirQuantidade}
                aoMudar={(v) => alterar("exibirQuantidade", v)}
              />
            </div>
            {empresa.cardsProduto?.estoque === false && (
              <p className="rounded-lg bg-gray-50 p-3 text-xs text-gray-500">
                A informação de estoque está desativada nos cards em Aparência.
                A quantidade será exibida nos detalhes, mas não nos cards até
                reativar a informação.
              </p>
            )}
          </div>

          <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="font-semibold">
              Quando o produto estiver indisponível
            </h2>
            <label className="block space-y-2 text-sm font-medium">
              <span>Mensagem de indisponibilidade</span>
              <input
                value={dados.mensagemIndisponivel}
                maxLength={100}
                onChange={(e) =>
                  alterar("mensagemIndisponivel", e.target.value)
                }
                placeholder={estoquePadrao.mensagemIndisponivel}
                className={input}
              />
            </label>
            <label className="block space-y-2 text-sm font-medium">
              <span>Ação disponível</span>
              <select
                value={dados.acaoIndisponivel}
                onChange={(e) =>
                  alterar(
                    "acaoIndisponivel",
                    e.target.value as ConfiguracaoEstoque["acaoIndisponivel"]
                  )
                }
                disabled={dados.ocultarIndisponiveis}
                className={`${input} disabled:opacity-50`}
              >
                <option value="bloquear">Bloquear adição ao carrinho</option>
                <option value="consultar">
                  Consultar disponibilidade pelo WhatsApp
                </option>
                <option value="orcamento">
                  Solicitar orçamento pelo WhatsApp
                </option>
              </select>
            </label>
            {dados.ocultarIndisponiveis ? (
              <p className="text-xs text-gray-500">
                A ação não aparece enquanto a opção de ocultar estiver ativa.
              </p>
            ) : (
              precisaWhatsapp && (
                <p
                  className={`flex items-start gap-2 rounded-lg p-3 text-xs ${whatsappValido ? "bg-gray-50 text-gray-600" : "bg-amber-50 text-amber-800"}`}
                >
                  <MessageCircle
                    size={17}
                    className="shrink-0"
                  />
                  {whatsappValido
                    ? "Abre uma consulta direta sobre o produto, sem adicioná-lo ao carrinho ou enviar um pedido."
                    : "Cadastre um WhatsApp válido em Minha empresa para utilizar essa ação."}
                </p>
              )
            )}
          </div>
        </div>
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold">Pré-visualização</h2>
          <p className="text-xs text-gray-500">
            Exemplos de apresentação com as opções selecionadas.
          </p>
          <div className="space-y-3">
            <div className="rounded-xl border border-gray-200 p-4">
              <p className="text-sm font-semibold">Produto disponível</p>
              <p className="mt-2 flex items-center gap-2 text-xs text-green-600">
                <CheckCircle2 size={16} /> {textoEstoque(exemplo, config)}
              </p>
              {empresa.funcionalidades.carrinho && (
                <div className="mt-3 rounded-lg bg-primary px-3 py-2.5 text-center text-sm font-medium text-white">
                  Adicionar
                </div>
              )}
            </div>
            <div
              className={`rounded-xl border border-gray-200 p-4 ${config.ocultarIndisponiveis ? "opacity-50" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">Produto indisponível</p>
                {config.ocultarIndisponiveis && (
                  <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
                    Oculto
                  </span>
                )}
              </div>
              <p className="mt-2 flex items-center gap-2 break-words text-xs text-red-600">
                <PackageX
                  size={16}
                  className="shrink-0"
                />{" "}
                {config.mensagemIndisponivel}
              </p>
              {!config.ocultarIndisponiveis &&
                (empresa.funcionalidades.carrinho ||
                  config.acaoIndisponivel !== "bloquear") && (
                  <div
                    className={`mt-3 rounded-lg border px-3 py-2.5 text-center text-sm font-medium ${precisaWhatsapp && whatsappValido ? "border-primary text-primary" : "border-gray-200 bg-gray-50 text-gray-500"}`}
                  >
                    {precisaWhatsapp && whatsappValido
                      ? config.acaoIndisponivel === "orcamento"
                        ? "Solicitar orçamento"
                        : "Consultar disponibilidade"
                      : "Indisponível"}
                  </div>
                )}
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-lg bg-gray-50 p-3 text-xs leading-relaxed text-gray-500">
            <Info
              size={17}
              className="shrink-0 text-primary"
            />
            Consultas e orçamentos não reservam estoque nem geram venda. O
            estoque continua sendo controlado pelo cadastro atual dos produtos.
          </div>
        </div>
      </div>

      {erro && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {erro}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => {
            setDados({ ...estoquePadrao });
            setErro("");
          }}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium"
        >
          <RotateCcw size={17} /> Restaurar padrão
        </button>
        <button
          type="button"
          disabled={!alterado}
          onClick={salvar}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
        >
          <Save size={18} /> Salvar alterações
        </button>
      </div>
    </section>
  );
}

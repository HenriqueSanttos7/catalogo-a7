import { quantidadeInteira, regrasValidas, obterConfiguracaoComercial } from "../../utils/regrasComerciais";
import { disponivelParaVenda } from "../../utils/politicaEstoque";
import { useEmpresaStore } from "../../stores/empresaStore";
import ImagemProduto from "../ui/ImagemProduto";
import { useState } from "react";

import {
  Package,
  Banknote,
  Images,
  ListChecks,
  Plus,
  Trash2,
  Save,
  X,
  Heart,
  ShoppingCart,
} from "lucide-react";

import { toast } from "sonner";

import UploadImagem from "./UploadImagem";
import { useCategoriasStore } from "../../stores/categoriasStore";
import { useProdutosStore } from "../../stores/produtosStore";
import { useFuncionalidades } from "../../hooks/useFuncionalidades";
import type { Produto } from "../../types/Produto";

interface FormularioProdutoProps {
  produto: Produto;
  onSalvar: (produto: Produto) => void;
  onCancelar: () => void;
  podeEditar?: boolean;
  podePrecos?: boolean;
}

const abas = [
  { id: "geral", nome: "Informações", icone: Package },
  { id: "precos", nome: "Preços e estoque", icone: Banknote },
  { id: "imagens", nome: "Imagens", icone: Images },
  { id: "especificacoes", nome: "Especificações", icone: ListChecks },
] as const;

const classeInput =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed";

export default function FormularioProduto({
  produto,
  onSalvar,
  onCancelar,
  podeEditar = true,
  podePrecos = true,
}: FormularioProdutoProps) {
  const [dados, setDados] = useState<Produto>(produto);
  const [precos, setPrecos] = useState({
    preco: String(produto.preco ?? ""),
    precoAntigo:
      produto.precoAntigo === undefined ? "" : String(produto.precoAntigo),
    precoCrediario:
      produto.precoCrediario === undefined
        ? ""
        : String(produto.precoCrediario),
  });

  const [aba, setAba] = useState<(typeof abas)[number]["id"]>(podeEditar ? "geral" : "precos");

  const [nomeEspecificacao, setNomeEspecificacao] = useState("");
  const [valorEspecificacao, setValorEspecificacao] = useState("");

  const produtos = useProdutosStore((state) => state.produtos);

  const categorias = useCategoriasStore((state) => state.categorias);
  const funcionalidades = useFuncionalidades();

  const imagens = dados.imagens ?? [];
  const comercial = obterConfiguracaoComercial(useEmpresaStore((s) => s.configuracoes.comercial));
  const exibirOfertaSite = dados.promocaoSite === true;

  function atualizar<K extends keyof Produto>(chave: K, valor: Produto[K]) {
    setDados((anterior) => ({
      ...anterior,
      [chave]: valor,
    }));
  }

  function adicionarEspecificacao() {
    const nome = nomeEspecificacao.trim();
    const valor = valorEspecificacao.trim();

    if (!nome || !valor) return;

    atualizar("especificacoes", {
      ...dados.especificacoes,
      [nome]: valor,
    });

    setNomeEspecificacao("");
    setValorEspecificacao("");
  }

  function removerEspecificacao(nome: string) {
    const especificacoes = {
      ...dados.especificacoes,
    };

    delete especificacoes[nome];

    atualizar("especificacoes", especificacoes);
  }

  function converterPreco(valor: unknown) {
    if (typeof valor !== "string" && typeof valor !== "number")
      return Number.NaN;

    const texto = String(valor).trim().replace(",", ".");

    if (!texto || texto === ".") return Number.NaN;

    return Number(texto);
  }

  function formatarPreco(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  const precoPreview = converterPreco(precos.preco);
  const precoAntigoPreview = converterPreco(precos.precoAntigo);
  const precoCrediarioPreview = converterPreco(precos.precoCrediario);
  const temDesconto =
    Number.isFinite(precoAntigoPreview) &&
    Number.isFinite(precoPreview) &&
    precoAntigoPreview > precoPreview;
  const disponivel = disponivelParaVenda(dados);

  function salvar() {
    if (podeEditar && (!dados.nome.trim() || !dados.codigo.trim())) {
      setAba("geral");
      toast.warning("Informe o nome e o código do produto.");
      return;
    }

    if (
      podeEditar && produtos.some(
        (item) =>
          item.id !== dados.id &&
          item.codigo.trim().toLowerCase() === dados.codigo.trim().toLowerCase()
      )
    ) {
      setAba("geral");
      toast.warning("Já existe um produto com esse código.");
      return;
    }

    if (
      podeEditar && !categorias.some(
        (categoria) => categoria.slug === dados.categoria && categoria.ativo
      )
    ) {
      setAba("geral");
      toast.warning("Selecione uma categoria ativa.");
      return;
    }

    const precoAtual = converterPreco(precos.preco);
    const precoAntigo = converterPreco(precos.precoAntigo);
    const precoCrediario = converterPreco(precos.precoCrediario);
    const estoque = Number(dados.estoque);

    const opcionais = [
      [precos.precoAntigo, precoAntigo],
      [precos.precoCrediario, precoCrediario],
    ] as const;
    if (podePrecos && (
      !Number.isFinite(precoAtual) ||
      precoAtual < 0 ||
      opcionais.some(([texto, valor]) =>
        texto.trim() !== "" && (!Number.isFinite(valor) || valor < 0)
      )
    )) {
      setAba("precos");
      toast.warning("Informe preços válidos.");
      return;
    }

    if (podeEditar && (!Number.isFinite(quantidadeInteira(estoque)) || estoque < 0)) {
      setAba("precos");
      toast.warning("Informe um estoque válido.");
      return;
    }

    if (podeEditar && !regrasValidas(dados.quantidadeMinima ?? 1, dados.incrementoQuantidade ?? 1)) {
      setAba("precos");
      toast.warning("Informe um mínimo e incremento positivos; o mínimo deve ser múltiplo do incremento (até 3 casas decimais).");
      return;
    }

    if (podePrecos && Number.isFinite(precoAntigo) && precoAntigo <= precoAtual) {
      setAba("precos");
      toast.warning("O preço antigo deve ser maior que o preço atual.");
      return;
    }

    const fotos = [...new Set([dados.imagem, ...imagens].filter((imagem) => typeof imagem === "string" && imagem.trim() !== ""))];

    onSalvar({
      ...dados,
      nome: dados.nome.trim(),
      codigo: dados.codigo.trim(),
      preco: precoAtual,
      precoAntigo: Number.isFinite(precoAntigo) ? precoAntigo : undefined,
      precoCrediario: Number.isFinite(precoCrediario)
        ? precoCrediario
        : undefined,
      estoque,
      imagem: fotos[0] ?? "",
      imagens: fotos,
    });
  }

  return (
    <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 md:p-6">
      {/* CABEÇALHO */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Cadastro de produto</h2>

        <button
          type="button"
          aria-label="Fechar formulário"
          onClick={onCancelar}
          className="rounded-full p-2 hover:bg-gray-100"
        >
          <X size={22} />
        </button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <aside className="order-1 lg:sticky lg:top-4 lg:order-2 lg:row-start-1">
          <h3 className="mb-3 text-sm font-semibold">
            Pré-visualização do card da home
          </h3>

          <article className="card-hover group relative flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
            {exibirOfertaSite && (
              <div className="absolute inset-x-0 top-0 z-10 bg-primary bg-degrade px-2 py-2 text-center text-[12px] font-bold uppercase text-white">
                OFERTA EXCLUSIVA SITE
              </div>
            )}

            {funcionalidades.favoritos && (
              <span
                aria-hidden="true"
                className={`absolute right-3 z-20 flex items-center justify-center rounded-full border border-gray-200 bg-white/90 p-2.5 backdrop-blur-sm ${exibirOfertaSite ? "top-12" : "top-3"}`}
              >
                <Heart
                  size={20}
                  strokeWidth={2}
                  className="text-gray-500"
                />
              </span>
            )}

            <div className="relative block aspect-4/4 shrink-0 overflow-hidden bg-white p-3 pt-8">
              <ImagemProduto
                src={dados.imagem}
                alt={dados.nome.trim() || "Imagem do produto"}
                className="h-full w-full object-contain transition-transform duration-400 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </div>

            <div className="flex flex-1 flex-col p-3 md:p-2">
              <p className="text-[10px] uppercase tracking-wide text-gray-400 md:text-xs">
                <span className={dados.marca.trim() ? "" : "text-gray-300"}>
                  {dados.marca.trim() || "Marca"}
                </span>{" "}
                · Cód.{" "}
                <span className={dados.codigo.trim() ? "" : "text-gray-300"}>
                  {dados.codigo.trim() || "Código"}
                </span>
              </p>

              <h3
                className={`mt-1 line-clamp-2 min-h-10 text-sm font-medium md:text-base ${dados.nome.trim() ? "" : "text-gray-300"}`}
              >
                {dados.nome.trim() || "Nome do produto"}
              </h3>

              <p
                className={`mt-2 text-xs ${disponivel ? "text-green-600" : "text-red-500"}`}
              >
                {disponivel ? "Disponível em estoque" : "Indisponível"}
              </p>

              {funcionalidades.exibirPrecos && dados.precoSobConsulta && <p className="mt-3 font-semibold text-primary">{comercial.mensagemPrecoConsulta}</p>}
              {funcionalidades.exibirPrecos && !dados.precoSobConsulta && (
                <>
                  <div className="mt-auto pt-2">
                    <div className="min-h-5">
                      {temDesconto && (
                        <p className="text-xs text-gray-400">
                          De:{" "}
                          <span className="line-through">
                            {formatarPreco(precoAntigoPreview)}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <p
                        className={`text-lg font-bold tracking-tight md:text-2xl ${Number.isFinite(precoPreview) ? "text-primary" : "text-gray-300"}`}
                      >
                        {Number.isFinite(precoPreview)
                          ? formatarPreco(precoPreview)
                          : "R$ 0,00"}
                      </p>

                      {dados.formaPagamento?.trim() ? (
                        <span className="text-sm font-medium text-secondary">
                          {dados.formaPagamento}
                        </span>
                      ) : (
                        <span className="text-sm font-medium text-gray-300">
                          Condição de pagamento
                        </span>
                      )}
                    </div>

                    <div className="mt-1 min-h-5">
                      {Number.isFinite(precoCrediarioPreview) ? (
                        <p className="text-xs text-gray-500">
                          <span className="font-medium text-foreground">
                            {formatarPreco(precoCrediarioPreview)}
                          </span>{" "}
                          no crediário
                        </p>
                      ) : (
                        <p className="text-xs text-gray-300">
                          Preço no crediário
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}

              {funcionalidades.carrinho && (
                <div
                  className={`btn-slide pointer-events-none mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-2 py-3 text-xs font-medium md:text-sm ${disponivel ? "" : "cursor-not-allowed opacity-50"}`}
                >
                  <ShoppingCart size={17} strokeWidth={1.5} />
                  Adicionar
                </div>
              )}
            </div>
          </article>
        </aside>

        <div className="order-2 min-w-0 space-y-6 lg:col-start-1 lg:row-start-1 lg:order-1">
          {/* ABAS */}
          <div className="flex gap-2 overflow-x-auto border-b border-gray-200">
            {abas.filter((item) => podeEditar || item.id === "precos").map((item) => {
              const Icone = item.icone;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAba(item.id)}
                  className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm ${aba === item.id ? "border-primary font-medium text-primary" : "border-transparent text-gray-500 hover:text-primary"}`}
                >
                  <Icone size={18} />
                  {item.nome}
                </button>
              );
            })}
          </div>

          {/* INFORMAÇÕES GERAIS */}
          {aba === "geral" && (
            <div className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                {(
                  [
                    ["codigo", "Código do produto"],
                    ["codigoBarras", "Código de barras (EAN)"],
                    ["nome", "Nome do produto"],
                    ["referencia", "Referência"],
                    ["marca", "Marca"],
                    ["fabricante", "Fabricante"],
                  ] as const
                ).map(([chave, titulo]) => (
                  <label
                    key={chave}
                    className="block space-y-2"
                  >
                    <span className="text-sm font-medium">{titulo}</span>

                    <input
                      value={dados[chave] ?? ""}
                      onChange={(e) => atualizar(chave, e.target.value)}
                      className={classeInput}
                    />
                  </label>
                ))}

                <label className="block space-y-2">
                  <span className="text-sm font-medium">Categoria</span>

                  <select
                    value={dados.categoria}
                    onChange={(e) => atualizar("categoria", e.target.value)}
                    className={classeInput}
                  >
                    <option value="">Selecione uma categoria</option>

                    {categorias.map((categoria) => (
                      <option
                        key={categoria.id}
                        value={categoria.slug}
                        disabled={!categoria.ativo}
                      >
                        {categoria.nome}
                        {!categoria.ativo ? " (Inativa)" : ""}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-2">
                  <span className="text-sm font-medium">Unidade de medida</span>

                  <select
                    value={dados.unidade ?? "UN"}
                    onChange={(e) => atualizar("unidade", e.target.value)}
                    className={classeInput}
                  >
                    <option value="UN">UN - Unidade</option>
                    <option value="KG">KG - Quilograma</option>
                    <option value="G">G - Grama</option>
                    <option value="MT">MT - Metro</option>
                    <option value="M2">M² - Metro quadrado</option>
                    <option value="LT">LT - Litro</option>
                    <option value="CX">CX - Caixa</option>
                    <option value="PC">PC - Peça</option>
                    <option value="PCT">PCT - Pacote</option>
                    <option value="PAR">PAR - Par</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-2">
                <span className="text-sm font-medium">Descrição</span>

                <textarea
                  rows={5}
                  value={dados.descricao}
                  onChange={(e) => atualizar("descricao", e.target.value)}
                  className={classeInput}
                />
              </label>

              <div className="space-y-4 border-t border-gray-200 pt-5">
                <h3 className="font-semibold">Controles comerciais</h3>

                {(
                  [
                    ["ativo", "Produto ativo", true],
                    ["disponivelEcommerce", "Disponível para e-commerce", true],
                    ["disponivelVenda", "Disponível para venda", true],
                    ["permiteEntrega", "Permite entrega", true],
                  ] as const
                ).map(([chave, titulo, padrao]) => (
                  <label
                    key={chave}
                    className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 p-4"
                  >
                    <span className="text-sm font-medium">{titulo}</span>

                    <input
                      type="checkbox"
                      checked={dados[chave] ?? padrao}
                      onChange={(e) => atualizar(chave, e.target.checked)}
                      className="h-4 w-4 accent-primary"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* PREÇOS E ESTOQUE */}
          {aba === "precos" && (
            <div className="grid gap-5 md:grid-cols-2">
              {(
                [
                  ["preco", "Preço atual (R$)"],
                  ["precoAntigo", "Preço antigo (R$)"],
                  ["precoCrediario", "Preço no crediário (R$)"],
                ] as const
              ).map(([chave, titulo]) => (
                <label
                  key={chave}
                  className="block space-y-2"
                >
                  <span className="text-sm font-medium">{titulo}</span>

                  <input
                    type="text"
                    inputMode="decimal"
                    disabled={!podePrecos}
                    value={precos[chave]}
                    onChange={(e) =>
                      setPrecos((anterior) => ({
                        ...anterior,
                        [chave]: e.target.value,
                      }))
                    }
                    className={classeInput}
                  />
                </label>
              ))}

              <label className="block space-y-2">
                <span className="text-sm font-medium">
                  Quantidade em estoque
                </span>

                <input
                  type="number"
                  min={0}
                  step={0.001}
                  disabled={!podeEditar}
                  value={dados.estoque}
                  onChange={(e) => atualizar("estoque", Number(e.target.value))}
                  className={classeInput}
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium">
                  Condição de pagamento
                </span>

                <input
                  disabled={!podePrecos}
                  value={dados.formaPagamento ?? ""}
                  placeholder="Ex.: no PIX"
                  onChange={(e) => atualizar("formaPagamento", e.target.value)}
                  className={classeInput}
                />
              </label>

              {(["quantidadeMinima", "incrementoQuantidade"] as const).map((campo) => (
                <label key={campo} className="block space-y-2">
                  <span className="text-sm font-medium">{campo === "quantidadeMinima" ? "Quantidade mínima por item" : "Incremento de quantidade"}</span>
                  <input type="number" min={0.001} step={0.001} disabled={!podeEditar} value={dados[campo] ?? 1} onChange={(e) => atualizar(campo, Number(e.target.value))} className={classeInput} />
                </label>
              ))}
              <p className="text-xs text-gray-500 md:col-span-2">Ex.: 1 e 1 para unidade; 0,5 e 0,25 para kg; 6 e 6 para caixa de seis unidades. O preço cadastrado corresponde a uma unidade de medida.</p>
              <label className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 p-4 md:col-span-2">
                <div><span className="text-sm font-medium">Preço sob consulta</span><p className="mt-1 text-xs text-gray-500">Oculta os valores deste produto em todo o catálogo público e no pedido.</p></div>
                <input type="checkbox" disabled={!podePrecos} checked={dados.precoSobConsulta === true} onChange={(e) => atualizar("precoSobConsulta", e.target.checked)} className="h-4 w-4 accent-primary" />
              </label>
              <label className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 p-4 md:col-span-2">
                <div>
                  <span className="text-sm font-medium">
                    Oferta exclusiva do site
                  </span>

                  <p className="mt-1 text-xs text-gray-500">
                    Exibir faixa de oferta exclusiva no produto.
                  </p>
                </div>

                <input
                  type="checkbox"
                  disabled={!podePrecos}
                  checked={dados.promocaoSite ?? false}
                  onChange={(e) => atualizar("promocaoSite", e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
              </label>
            </div>
          )}

          {/* IMAGENS */}
          {aba === "imagens" && (
            <div className="space-y-6">
              <div className="max-w-sm">
                <UploadImagem
                  titulo="Imagem principal (opcional)"
                  valor={dados.imagem}
                  largura={800}
                  altura={800}
                  tamanhoMaximo={10}
                  limiteKB={120}
                  onChange={(imagem) =>
                    setDados((anterior) => ({
                      ...anterior,
                      imagem,
                      imagens: (anterior.imagens ?? []).filter(
                        (item) => item !== anterior.imagem
                      ),
                    }))
                  }
                />
              </div>

              <div className="border-t border-gray-200 pt-5">
                <h3 className="font-semibold">Galeria de imagens</h3>

                <p className="mt-1 text-sm text-gray-500">
                  Adicione imagens complementares do produto.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                  {imagens.map((imagem, index) => (
                    <div
                      key={index}
                      className="relative overflow-hidden rounded-xl border border-gray-200 bg-white"
                    >
                      {imagem ? (
                        <ImagemProduto
                          src={imagem}
                          alt={`Imagem ${index + 1}`}
                          className="aspect-square w-full object-contain p-3"
                        />
                      ) : (
                        <UploadImagem
                          titulo={`Imagem ${index + 1}`}
                          valor=""
                          largura={800}
                          altura={800}
                          tamanhoMaximo={10}
                          limiteKB={100}
                          onChange={(novaImagem) =>
                            setDados((anterior) => ({
                              ...anterior,
                              imagens: (anterior.imagens ?? []).map(
                                (item, i) => (i === index ? novaImagem : item)
                              ),
                            }))
                          }
                        />
                      )}

                      <button
                        type="button"
                        aria-label="Remover imagem"
                        onClick={() =>
                          atualizar(
                            "imagens",
                            imagens.filter((_, i) => i !== index)
                          )
                        }
                        className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-500 shadow"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}

                  {imagens.length < 5 && (
                    <button
                      type="button"
                      onClick={() => atualizar("imagens", [...imagens, ""])}
                      className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 text-sm text-primary hover:border-primary"
                    >
                      <Plus size={25} />
                      Adicionar imagem
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ESPECIFICAÇÕES */}
          {aba === "especificacoes" && (
            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-semibold">Características técnicas</h3>

                {Object.entries(dados.especificacoes ?? {}).map(
                  ([nome, valor]) => (
                    <div
                      key={nome}
                      className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 p-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{nome}</p>

                        <p className="wrap-break-word text-sm text-gray-500">
                          {valor}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remover ${nome}`}
                        onClick={() => removerEspecificacao(nome)}
                        className="text-red-500"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  )
                )}

                <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                  <input
                    value={nomeEspecificacao}
                    onChange={(e) => setNomeEspecificacao(e.target.value)}
                    placeholder="Ex.: Armazenamento"
                    className={classeInput}
                  />

                  <input
                    value={valorEspecificacao}
                    onChange={(e) => setValorEspecificacao(e.target.value)}
                    placeholder="Ex.: 256 GB"
                    className={classeInput}
                  />

                  <button
                    type="button"
                    onClick={adicionarEspecificacao}
                    className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm text-white"
                  >
                    <Plus size={18} />
                    Adicionar
                  </button>
                </div>
              </div>

              <div className="space-y-4 border-t border-gray-200 pt-5">
                {(
                  [
                    ["destaque", "Exibir como produto em destaque"],
                    ["novidade", "Exibir como novidade"],
                  ] as const
                ).map(([chave, titulo]) => (
                  <label
                    key={chave}
                    className="flex items-center gap-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(dados[chave])}
                      onChange={(e) => atualizar(chave, e.target.checked)}
                      className="h-4 w-4 accent-primary"
                    />

                    {titulo}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* AÇÕES */}
          <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-5">
            <button
              type="button"
              onClick={onCancelar}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={salvar}
              className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover"
            >
              <Save size={18} />
              Salvar produto
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

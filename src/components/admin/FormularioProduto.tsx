import { useState } from "react";

import { Package, Banknote, Images, ListChecks, Plus, Trash2, Save, X } from "lucide-react";

import { toast } from "sonner";

import UploadImagem from "./UploadImagem";
import { useCategoriasStore } from "../../stores/categoriasStore";
import { useProdutosStore } from "../../stores/produtosStore";
import type { Produto } from "../../types/Produto";

interface FormularioProdutoProps {
  produto: Produto;
  onSalvar: (produto: Produto) => void;
  onCancelar: () => void;
}

const abas = [
  { id: "geral", nome: "Informações", icone: Package },
  { id: "precos", nome: "Preços e estoque", icone: Banknote },
  { id: "imagens", nome: "Imagens", icone: Images },
  { id: "especificacoes", nome: "Especificações", icone: ListChecks },
] as const;

const classeInput = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary";

export default function FormularioProduto({ produto, onSalvar, onCancelar }: FormularioProdutoProps) {
  const [dados, setDados] = useState<Produto>(produto);

  const [aba, setAba] = useState<(typeof abas)[number]["id"]>("geral");

  const [nomeEspecificacao, setNomeEspecificacao] = useState("");
  const [valorEspecificacao, setValorEspecificacao] = useState("");

  const produtos = useProdutosStore((state) => state.produtos);

  const categorias = useCategoriasStore((state) => state.categorias);

  const imagens = dados.imagens ?? [];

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

  function salvar() {
    if (!dados.nome.trim() || !dados.codigo.trim()) {
      setAba("geral");
      toast.warning("Informe o nome e o código do produto.");
      return;
    }

    if (produtos.some((item) => item.id !== dados.id && item.codigo.trim().toLowerCase() === dados.codigo.trim().toLowerCase())) {
      setAba("geral");
      toast.warning("Já existe um produto com esse código.");
      return;
    }

    if (!categorias.some((categoria) => categoria.slug === dados.categoria && categoria.ativo)) {
      setAba("geral");
      toast.warning("Selecione uma categoria ativa.");
      return;
    }

    const valores = [dados.preco, dados.precoAntigo, dados.precoCrediario];

    if (valores.some((valor) => valor !== undefined && (!Number.isFinite(valor) || valor < 0)) || !Number.isInteger(dados.estoque) || dados.estoque < 0) {
      setAba("precos");
      toast.warning("Informe preços e estoque válidos.");
      return;
    }

    if (dados.precoAntigo !== undefined && dados.precoAntigo <= dados.preco) {
      setAba("precos");
      toast.warning("O preço antigo deve ser maior que o preço atual.");
      return;
    }

    if (!dados.imagem) {
      setAba("imagens");
      toast.warning("Selecione a imagem principal.");
      return;
    }

    onSalvar({
      ...dados,
      nome: dados.nome.trim(),
      codigo: dados.codigo.trim(),
      imagens: [...new Set([dados.imagem, ...imagens.filter(Boolean)])],
    });
  }

  return (
    <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 md:p-6">
      {/* CABEÇALHO */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Cadastro de produto</h2>

        <button type="button" aria-label="Fechar formulário" onClick={onCancelar} className="rounded-full p-2 hover:bg-gray-100">
          <X size={22} />
        </button>
      </div>

      {/* ABAS */}
      <div className="flex gap-2 overflow-x-auto border-b border-gray-200">
        {abas.map((item) => {
          const Icone = item.icone;

          return (
            <button key={item.id} type="button" onClick={() => setAba(item.id)} className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm ${aba === item.id ? "border-primary font-medium text-primary" : "border-transparent text-gray-500 hover:text-primary"}`}>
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
              <label key={chave} className="block space-y-2">
                <span className="text-sm font-medium">{titulo}</span>

                <input value={dados[chave] ?? ""} onChange={(e) => atualizar(chave, e.target.value)} className={classeInput} />
              </label>
            ))}

            <label className="block space-y-2">
              <span className="text-sm font-medium">Categoria</span>

              <select value={dados.categoria} onChange={(e) => atualizar("categoria", e.target.value)} className={classeInput}>
                <option value="">Selecione uma categoria</option>

                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.slug} disabled={!categoria.ativo}>
                    {categoria.nome}
                    {!categoria.ativo ? " (Inativa)" : ""}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">Unidade de medida</span>

              <select value={dados.unidade ?? "UN"} onChange={(e) => atualizar("unidade", e.target.value)} className={classeInput}>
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

            <textarea rows={5} value={dados.descricao} onChange={(e) => atualizar("descricao", e.target.value)} className={classeInput} />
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
              <label key={chave} className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 p-4">
                <span className="text-sm font-medium">{titulo}</span>

                <input type="checkbox" checked={dados[chave] ?? padrao} onChange={(e) => atualizar(chave, e.target.checked)} className="h-4 w-4 accent-primary" />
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
            <label key={chave} className="block space-y-2">
              <span className="text-sm font-medium">{titulo}</span>

              <input type="number" min={0} step="0.01" value={dados[chave] ?? ""} onChange={(e) => atualizar(chave, e.target.value === "" && chave !== "preco" ? undefined : Number(e.target.value))} className={classeInput} />
            </label>
          ))}

          <label className="block space-y-2">
            <span className="text-sm font-medium">Quantidade em estoque</span>

            <input type="number" min={0} step={1} value={dados.estoque} onChange={(e) => atualizar("estoque", Number(e.target.value))} className={classeInput} />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium">Condição de pagamento</span>

            <input value={dados.formaPagamento ?? ""} placeholder="Ex.: no PIX" onChange={(e) => atualizar("formaPagamento", e.target.value)} className={classeInput} />
          </label>

          <label className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 p-4 md:col-span-2">
            <div>
              <span className="text-sm font-medium">Oferta exclusiva do site</span>

              <p className="mt-1 text-xs text-gray-500">Exibir faixa de oferta exclusiva no produto.</p>
            </div>

            <input type="checkbox" checked={dados.promocaoSite ?? false} onChange={(e) => atualizar("promocaoSite", e.target.checked)} className="h-4 w-4 accent-primary" />
          </label>
        </div>
      )}

      {/* IMAGENS */}
      {aba === "imagens" && (
        <div className="space-y-6">
          <div className="max-w-sm">
            <UploadImagem
              titulo="Imagem principal"
              valor={dados.imagem}
              largura={800}
              altura={800}
              tamanhoMaximo={10}
              limiteKB={120}
              onChange={(imagem) =>
                setDados((anterior) => ({
                  ...anterior,
                  imagem,
                  imagens: (anterior.imagens ?? []).filter((item) => item !== anterior.imagem),
                }))
              }
            />
          </div>

          <div className="border-t border-gray-200 pt-5">
            <h3 className="font-semibold">Galeria de imagens</h3>

            <p className="mt-1 text-sm text-gray-500">Adicione imagens complementares do produto.</p>

            <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
              {imagens.map((imagem, index) => (
                <div key={index} className="relative overflow-hidden rounded-xl border border-gray-200 bg-white">
                  {imagem ? (
                    <img src={imagem} alt={`Imagem ${index + 1}`} className="aspect-square w-full object-contain p-3" />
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
                          imagens: (anterior.imagens ?? []).map((item, i) => (i === index ? novaImagem : item)),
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
                        imagens.filter((_, i) => i !== index),
                      )
                    }
                    className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-500 shadow"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}

              {imagens.length < 5 && (
                <button type="button" onClick={() => atualizar("imagens", [...imagens, ""])} className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 text-sm text-primary hover:border-primary">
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

            {Object.entries(dados.especificacoes ?? {}).map(([nome, valor]) => (
              <div key={nome} className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 p-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{nome}</p>

                  <p className="wrap-break-word text-sm text-gray-500">{valor}</p>
                </div>

                <button type="button" aria-label={`Remover ${nome}`} onClick={() => removerEspecificacao(nome)} className="text-red-500">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}

            <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
              <input value={nomeEspecificacao} onChange={(e) => setNomeEspecificacao(e.target.value)} placeholder="Ex.: Armazenamento" className={classeInput} />

              <input value={valorEspecificacao} onChange={(e) => setValorEspecificacao(e.target.value)} placeholder="Ex.: 256 GB" className={classeInput} />

              <button type="button" onClick={adicionarEspecificacao} className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm text-white">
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
              <label key={chave} className="flex items-center gap-3 text-sm">
                <input type="checkbox" checked={Boolean(dados[chave])} onChange={(e) => atualizar(chave, e.target.checked)} className="h-4 w-4 accent-primary" />

                {titulo}
              </label>
            ))}
          </div>
        </div>
      )}

      {/* AÇÕES */}
      <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-5">
        <button type="button" onClick={onCancelar} className="rounded-xl border border-gray-200 px-5 py-3 text-sm">
          Cancelar
        </button>

        <button type="button" onClick={salvar} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover">
          <Save size={18} />
          Salvar produto
        </button>
      </div>
    </div>
  );
}

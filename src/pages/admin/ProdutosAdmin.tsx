import ImagemProduto from "../../components/ui/ImagemProduto";
import { useState } from "react";

import {
  Plus,
  Search,
  Package,
  CheckCircle,
  Archive,
  Pencil,
  Copy,
  Trash2,
  ListChecks,
} from "lucide-react";

import { toast } from "sonner";

import FormularioProduto from "../../components/admin/FormularioProduto";
import EdicaoProdutosMassa from "../../components/admin/EdicaoProdutosMassa";
import { useProdutosStore } from "../../stores/produtosStore";
import { useCategoriasStore } from "../../stores/categoriasStore";
import type { Produto } from "../../types/Produto";
import { useAcessoAdmin } from "../../hooks/useAcessoAdmin";

const classeInput =
  "rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary";

export default function ProdutosAdmin() {
  const { pode } = useAcessoAdmin();
  const podeEditar = pode("produtos_editar");
  const podePrecos = pode("produtos_precos");
  const podeCadastrar = podeEditar && podePrecos;
  const podeEdicaoMassa = podeEditar || podePrecos;
  const produtos = useProdutosStore((state) => state.produtos);
  const salvarProduto = useProdutosStore((state) => state.salvarProduto);
  const removerProduto = useProdutosStore((state) => state.removerProduto);

  const alternarStatus = useProdutosStore((state) => state.alternarStatus);

  const categorias = useCategoriasStore((state) => state.categorias);

  const [fabricante, setFabricante] = useState("");
  const [ecommerce, setEcommerce] = useState("");

  const fabricantes = [
    ...new Set(produtos.map((produto) => produto.fabricante).filter(Boolean)),
  ].sort();

  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [status, setStatus] = useState("");
  const [editando, setEditando] = useState<Produto | null>(null);
  const [selecionados, setSelecionados] = useState<Set<number>>(() => new Set());
  const [edicaoMassaAberta, setEdicaoMassaAberta] = useState(false);

  const ativos = produtos.filter((produto) => produto.ativo !== false).length;

  const semEstoque = produtos.filter((produto) => produto.estoque <= 0).length;

  const lista = produtos.filter((produto) => {
    const termo = busca.trim().toLowerCase();

    const correspondeBusca = [
      produto.nome,
      produto.codigo,
      produto.codigoBarras,
      produto.referencia,
      produto.marca,
      produto.fabricante,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(termo);

    const correspondeCategoria = !categoria || produto.categoria === categoria;

    const correspondeStatus =
      !status ||
      (status === "ativo" && produto.ativo !== false) ||
      (status === "inativo" && produto.ativo === false) ||
      (status === "sem-estoque" && produto.estoque <= 0);

    const correspondeFabricante =
      !fabricante || produto.fabricante === fabricante;

    const correspondeEcommerce =
      !ecommerce ||
      (ecommerce === "sim" && produto.disponivelEcommerce !== false) ||
      (ecommerce === "nao" && produto.disponivelEcommerce === false);

    return (
      correspondeBusca &&
      correspondeCategoria &&
      correspondeStatus &&
      correspondeFabricante &&
      correspondeEcommerce
    );
  });

  const listaSelecionada = lista.filter((produto) => selecionados.has(produto.id));
  const todosSelecionados = lista.length > 0 && listaSelecionada.length === lista.length;

  function limparSelecao() {
    setEdicaoMassaAberta(false);
    setSelecionados(new Set());
  }

  function alternarSelecao(id: number) {
    if (!podeEdicaoMassa || editando) return;
    setEdicaoMassaAberta(false);
    setSelecionados((anteriores) => {
      const proximos = new Set(anteriores);
      if (proximos.has(id)) proximos.delete(id);
      else proximos.add(id);
      return proximos;
    });
  }

  function selecionarTodos() {
    if (!podeEdicaoMassa || editando) return;
    setEdicaoMassaAberta(false);
    setSelecionados(todosSelecionados ? new Set() : new Set(lista.map((p) => p.id)));
  }

  function gerarId() {
    return Math.max(Date.now(), ...produtos.map((p) => p.id + 1));
  }

  function abrirFormulario(produto: Produto) {
    if (!podeEditar && !podePrecos) return;
    limparSelecao();
    setEditando(produto);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function novoProduto() {
    if (!podeCadastrar) return;
    abrirFormulario({
      id: gerarId(),
      codigo: "",
      nome: "",
      marca: "",
      descricao: "",
      categoria: "",
      preco: 0,
      estoque: 0,
      imagem: "",
      imagens: [],
      especificacoes: {},
      destaque: false,
      novidade: false,
      ativo: true,
      codigoBarras: "",
      referencia: "",
      unidade: "UN",
      fabricante: "",
      disponivelEcommerce: true,
      disponivelVenda: true,
      permiteEntrega: true,
      promocaoSite: false,
    });
  }

  function duplicar(produto: Produto) {
    if (!podeCadastrar) return;
    abrirFormulario({
      ...produto,
      id: gerarId(),
      codigo: "",
      nome: `${produto.nome} - Cópia`,
      estoque: 0,
      ativo: false,
      codigoBarras: "",
      disponivelEcommerce: false,
      promocaoSite: false,
    });
  }

  function salvar(produto: Produto) {
    const original = useProdutosStore.getState().produtos.find((p) => p.id === produto.id);
    if ((!podeEditar && !podePrecos) || (!original && !podeCadastrar)) {
      toast.error("Seu perfil não permite esta operação.");
      return;
    }

    // Preservar todos os campos fora das permissões concedidas.
    let dados = produto;
    if (original && !podeEditar) {
      dados = {
        ...original,
        preco: produto.preco,
        precoAntigo: produto.precoAntigo,
        precoCrediario: produto.precoCrediario,
        formaPagamento: produto.formaPagamento,
        promocaoSite: produto.promocaoSite,
      };
    } else if (original && !podePrecos) {
      dados = {
        ...produto,
        preco: original.preco,
        precoAntigo: original.precoAntigo,
        precoCrediario: original.precoCrediario,
        formaPagamento: original.formaPagamento,
        promocaoSite: original.promocaoSite,
      };
    }

    try {
      salvarProduto(dados);
      setEditando(null);
      toast.success("Produto salvo com sucesso!");
    } catch {
      toast.error("Não foi possível salvar. Verifique o armazenamento.");
    }
  }

  function excluir(produto: Produto) {
    if (!podeEditar) return;
    if (window.confirm(`Excluir o produto "${produto.nome}"?`)) {
      removerProduto(produto.id);
      toast.success("Produto removido!");
    }
  }

  function formatarPreco(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  return (
    <section className="space-y-6">
      {/* CABEÇALHO */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Produtos</h1>

          <p className="mt-2 text-sm text-gray-500">
            Gerencie os produtos do catálogo.
          </p>
        </div>

        <button
          type="button"
          disabled={(!!editando && (podeEditar || podePrecos)) || !podeCadastrar}
          title={podeCadastrar ? "Novo produto" : "Cadastro exige permissão de edição e preços"}
          onClick={novoProduto}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
        >
          <Plus size={20} />
          Novo produto
        </button>
      </div>

      {!podeEditar && !podePrecos && (
        <p className="rounded-xl bg-gray-100 p-3 text-sm text-gray-600">
          Seu perfil possui acesso somente para consulta.
        </p>
      )}

      {/* FORMULÁRIO */}
      {editando && (podeEditar || podePrecos) && (
        <FormularioProduto
          key={`${editando.id}-${podeEditar}-${podePrecos}`}
          podeEditar={podeEditar}
          podePrecos={podePrecos}
          produto={editando}
          onSalvar={salvar}
          onCancelar={() => setEditando(null)}
        />
      )}

      {/* INDICADORES */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            titulo: "Total de produtos",
            valor: produtos.length,
            icone: Package,
          },
          {
            titulo: "Produtos ativos",
            valor: ativos,
            icone: CheckCircle,
          },
          {
            titulo: "Sem estoque",
            valor: semEstoque,
            icone: Archive,
          },
        ].map((item) => {
          const Icone = item.icone;

          return (
            <div
              key={item.titulo}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="mb-4 w-fit rounded-xl bg-primary/10 p-3 text-primary">
                <Icone
                  size={23}
                  strokeWidth={1.7}
                />
              </div>

              <p className="text-sm text-gray-500">{item.titulo}</p>

              <p className="mt-2 text-3xl font-semibold">{item.valor}</p>
            </div>
          );
        })}
      </div>

      {/* FILTROS */}
      <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4">
        <div className="grid gap-3 lg:grid-cols-[2fr_1fr_1fr]">
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4">
            <Search
              size={18}
              className="text-gray-400"
            />

            <input
              value={busca}
              onChange={(e) => { setBusca(e.target.value); limparSelecao(); }}
              placeholder="Buscar nome, código ou referência..."
              className="min-w-0 flex-1 py-3 text-sm outline-none"
            />
          </div>

          <select
            value={categoria}
            onChange={(e) => { setCategoria(e.target.value); limparSelecao(); }}
            className={classeInput}
          >
            <option value="">Todas as categorias</option>

            {categorias.map((item) => (
              <option
                key={item.id}
                value={item.slug}
              >
                {item.nome}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); limparSelecao(); }}
            className={classeInput}
          >
            <option value="">Todos os status</option>
            <option value="ativo">Ativos</option>
            <option value="inativo">Inativos</option>
            <option value="sem-estoque">Sem estoque</option>
          </select>

          <select
            value={fabricante}
            onChange={(e) => { setFabricante(e.target.value); limparSelecao(); }}
            className={classeInput}
          >
            <option value="">Todos os fabricantes</option>

            {fabricantes.map((item) => (
              <option
                key={item}
                value={item}
              >
                {item}
              </option>
            ))}
          </select>

          <select
            value={ecommerce}
            onChange={(e) => { setEcommerce(e.target.value); limparSelecao(); }}
            className={classeInput}
          >
            <option value="">Disponibilidade e-commerce</option>
            <option value="sim">Disponível</option>
            <option value="nao">Indisponível</option>
          </select>
        </div>

        <p className="text-xs text-gray-500">
          {lista.length} produto(s) encontrado(s)
        </p>

        {podeEdicaoMassa && listaSelecionada.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-primary/5 p-3">
            <p role="status" aria-live="polite" className="text-sm font-medium text-primary">
              {listaSelecionada.length} de {lista.length} produtos selecionados
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" disabled={!!editando} onClick={limparSelecao} className="rounded-lg px-3 py-2 text-xs font-medium text-gray-500 hover:bg-gray-100 disabled:opacity-50">Limpar seleção</button>
              <button type="button" disabled={!!editando} onClick={() => setEdicaoMassaAberta(true)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50">
                <ListChecks size={18} aria-hidden="true" /> Editar selecionados
              </button>
            </div>
          </div>
        )}

        {podeEdicaoMassa && edicaoMassaAberta && listaSelecionada.length > 0 && !editando && (
          <EdicaoProdutosMassa
            key={`${podeEditar}-${podePrecos}`}
            produtos={listaSelecionada}
            categorias={categorias}
            podeEditar={podeEditar}
            podePrecos={podePrecos}
            onCancelar={() => setEdicaoMassaAberta(false)}
            onAplicado={(quantidade) => {
              setEdicaoMassaAberta(false);
              limparSelecao();
              toast.success(`${quantidade} ${quantidade === 1 ? "produto atualizado" : "produtos atualizados"} com sucesso!`);
            }}
          />
        )}

        {/* TABELA */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[810px] text-left text-sm">
            <thead className="border-y border-gray-100 bg-gray-50 text-xs text-gray-500">
              <tr>
                {podeEdicaoMassa && (
                  <th className="w-12 py-4 pl-4 pr-1">
                    <input
                      type="checkbox"
                      ref={(elemento) => {
                        if (elemento) elemento.indeterminate = listaSelecionada.length > 0 && !todosSelecionados;
                      }}
                      checked={todosSelecionados}
                      disabled={!lista.length || !!editando}
                      onChange={selecionarTodos}
                      aria-label="Selecionar todos os produtos filtrados"
                      title="Selecionar todos os produtos filtrados"
                      className="h-4 w-4 cursor-pointer accent-primary disabled:opacity-40"
                    />
                  </th>
                )}
                <th className="p-4 font-medium">Produto</th>
                <th className="p-4 font-medium">Categoria</th>
                <th className="p-4 font-medium">Preço</th>
                <th className="p-4 font-medium">Estoque</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Ações</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {lista.map((produto) => (
                <tr
                  key={produto.id}
                  className={`transition-colors hover:bg-gray-50 ${podeEdicaoMassa && selecionados.has(produto.id) ? "bg-primary/5" : ""}`}
                >
                  {podeEdicaoMassa && (
                    <td className="w-12 py-4 pl-4 pr-1">
                      <input type="checkbox" checked={selecionados.has(produto.id)} disabled={!!editando} onChange={() => alternarSelecao(produto.id)} aria-label={`Selecionar ${produto.nome}`} className="h-4 w-4 cursor-pointer accent-primary disabled:opacity-40" />
                    </td>
                  )}
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <ImagemProduto
                        src={produto.imagem}
                        alt={produto.nome}
                        className="h-14 w-14 shrink-0 rounded-lg border border-gray-100 bg-white object-contain p-1"
                      />

                      <div className="min-w-32">
                        <p className="font-medium">{produto.nome}</p>

                        <p className="mt-1 text-xs text-gray-500">
                          Cód. {produto.codigo}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="p-4 text-gray-500">
                    {categorias.find((item) => item.slug === produto.categoria)
                      ?.nome ?? "Sem categoria"}
                  </td>

                  <td className="whitespace-nowrap p-4 font-medium text-primary">
                    {formatarPreco(produto.preco)}
                  </td>

                  <td className="p-4">
                    <span
                      className={
                        produto.estoque > 0 ? "text-green-600" : "text-red-500"
                      }
                    >
                      {produto.estoque} un.
                    </span>
                  </td>

                  <td className="p-4">
                    <button
                      type="button"
                      role="switch"
                      aria-label={`Ativar ${produto.nome}`}
                      aria-checked={produto.ativo !== false}
                      disabled={(!!editando && (podeEditar || podePrecos)) || !podeEditar}
                      onClick={() => { if (podeEditar) alternarStatus(produto.id); }}
                      className={`rounded-full px-3 py-1 text-xs font-medium disabled:cursor-default ${produto.ativo !== false ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}
                    >
                      {produto.ativo !== false ? "Ativo" : "Inativo"}
                    </button>
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Editar"
                        aria-label="Editar produto"
                        disabled={(!!editando && (podeEditar || podePrecos)) || (!podeEditar && !podePrecos)}
                        onClick={() => abrirFormulario(produto)}
                        className="rounded-lg p-2 text-primary hover:bg-primary/10 disabled:opacity-30"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        type="button"
                        title="Duplicar"
                        aria-label="Duplicar produto"
                        disabled={(!!editando && (podeEditar || podePrecos)) || !podeCadastrar}
                        onClick={() => duplicar(produto)}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                      >
                        <Copy size={18} />
                      </button>

                      <button
                        type="button"
                        title="Excluir"
                        aria-label="Excluir produto"
                        disabled={(!!editando && (podeEditar || podePrecos)) || !podeEditar}
                        onClick={() => excluir(produto)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-30"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {lista.length === 0 && (
          <div className="flex flex-col items-center py-16 text-center">
            <Package
              size={48}
              strokeWidth={1}
              className="text-gray-300"
            />

            <h2 className="mt-4 font-semibold">Nenhum produto encontrado</h2>

            <p className="mt-2 text-sm text-gray-500">
              Cadastre um produto ou altere os filtros.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

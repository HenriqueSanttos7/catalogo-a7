import { Link } from "react-router-dom";

import {
  Package,
  LayoutGrid,
  Images,
  Archive,
  ExternalLink,
  Settings,
  Palette,
  Store,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  CircleMinus,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";

import { useEmpresaStore } from "../../stores/empresaStore";
import { useProdutosStore } from "../../stores/produtosStore";
import { useCategoriasStore } from "../../stores/categoriasStore";
import { useBannersStore } from "../../stores/bannersStore";
import { useProdutos } from "../../hooks/useProdutos";
import { useAcessoAdmin } from "../../hooks/useAcessoAdmin";
import { menusAdmin } from "../../config/menusAdmin";

const acessosRapidos = [
  {
    titulo: "Gerenciar produtos",
    descricao: "Cadastro, preços e estoque",
    icone: Package,
    rota: "/admin/produtos",
  },
  {
    titulo: "Gerenciar categorias",
    descricao: "Organização do catálogo",
    icone: LayoutGrid,
    rota: "/admin/categorias",
  },
  {
    titulo: "Gerenciar banners",
    descricao: "Campanhas e divulgações",
    icone: Images,
    rota: "/admin/banners",
  },
  {
    titulo: "Personalizar catálogo",
    descricao: "Identidade visual e configurações",
    icone: Palette,
    rota: "/admin/aparencia",
  },
];

export default function VisaoGeral() {
  const { pode } = useAcessoAdmin();

  function podeAcessar(rota: string) {
    const menu = menusAdmin.find((item) => item.rota === rota);
    return menu ? pode(menu.permissao) : false;
  }
  const empresa = useEmpresaStore((state) => state.configuracoes);

  const produtos = useProdutosStore((state) => state.produtos);

  const categorias = useCategoriasStore((state) => state.categorias);

  const banners = useBannersStore((state) => state.banners);

  const produtosVisiveis = useProdutos();

  const categoriasAtivas = categorias.filter((categoria) => categoria.ativo);

  const bannersAtivos = banners.filter((banner) => banner.ativo);

  const semEstoque = produtosVisiveis.filter((produto) => produto.estoque <= 0);

  const identidade = empresa.identidadeVisual;

  const funcionalidades = empresa.funcionalidades;

  const indicadores = [
    {
      titulo: "Produtos",
      valor: produtos.length,
      descricao: `${produtosVisiveis.length} visíveis no catálogo`,
      icone: Package,
      rota: "/admin/produtos",
    },
    {
      titulo: "Categorias",
      valor: categorias.length,
      descricao: `${categoriasAtivas.length} categorias ativas`,
      icone: LayoutGrid,
      rota: "/admin/categorias",
    },
    {
      titulo: "Banners",
      valor: banners.length,
      descricao: `${bannersAtivos.length} banners ativos`,
      icone: Images,
      rota: "/admin/banners",
    },
    {
      titulo: "Sem estoque",
      valor: semEstoque.length,
      descricao: "Produtos visíveis sem saldo",
      icone: Archive,
      rota: "/admin/produtos",
    },
  ];

  const cores = [
    { nome: "Primária", valor: identidade.primary },
    { nome: "Hover", valor: identidade.primaryHover },
    { nome: "Secundária", valor: identidade.secondary },
    { nome: "Fundo", valor: identidade.background },
    { nome: "Texto", valor: identidade.foreground },
  ];

  const recursos = [
    {
      nome: "Exibição de preços",
      ativo: funcionalidades.exibirPrecos,
    },
    {
      nome: "Carrinho de compras",
      ativo: funcionalidades.carrinho,
    },
    {
      nome: "Pedidos pelo WhatsApp",
      ativo: funcionalidades.pedidosWhatsApp,
    },
    {
      nome: "Favoritos",
      ativo: funcionalidades.favoritos,
    },
    {
      nome: "Produtos em destaque",
      ativo: funcionalidades.destaques,
    },
    {
      nome: "Novidades",
      ativo: funcionalidades.novidades,
    },
  ];

  const contatos = [
    {
      titulo: "Telefone",
      valor: empresa.telefone,
      icone: Phone,
    },
    {
      titulo: "WhatsApp",
      valor: empresa.whatsapp,
      icone: Phone,
    },
    {
      titulo: "E-mail",
      valor: empresa.email,
      icone: Mail,
    },
    {
      titulo: "Endereço",
      valor: empresa.endereco,
      icone: MapPin,
    },
    {
      titulo: "Funcionamento",
      valor: empresa.horarioFuncionamento,
      icone: Clock,
    },
  ];

  const modalidades = {
    catalogo: "Catálogo comercial",
    orcamento: "Catálogo de orçamento",
    cardapio: "Cardápio digital",
  };

  return (
    <section className="min-w-0 space-y-6">
      {/* CABEÇALHO */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Visão Geral
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Acompanhe e gerencie seu catálogo em um só lugar.
          </p>
        </div>

        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          <ExternalLink size={17} />
          Ver catálogo
        </Link>
      </div>

      {/* IDENTIDADE DA EMPRESA */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="relative h-28 overflow-hidden bg-linear-to-r from-primary to-primary-hover md:h-32">
          <div className="absolute -right-16 -top-28 h-80 w-80 rounded-full border-40 border-white/5" />

          <div className="absolute -bottom-36 right-24 h-64 w-64 rounded-full bg-white/5" />

          <span className="relative inline-block px-6 pt-5 text-xs font-medium tracking-widest text-white/70">
            SUA EMPRESA
          </span>
        </div>

        <div className="relative px-5 pb-6 md:px-7">
          {/* LOGOMARCA E NOME */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="-mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white shadow-md md:h-28 md:w-28">
                {empresa.logo ? (
                  <img
                    src={empresa.logo}
                    alt={empresa.nome}
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <Store
                    size={42}
                    strokeWidth={1.5}
                    className="text-primary"
                  />
                )}
              </div>

              <h2 className="mt-4 text-2xl font-semibold">{empresa.nome}</h2>

              <p className="mt-1 text-sm text-gray-500">
                {empresa.segmento || "Segmento não informado"}
              </p>
            </div>

            {pode("empresa") && (
<Link
              to="/admin/empresa"
              className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
            >
              <Settings size={17} />
              Editar empresa
            </Link>
            )}
          </div>

          {empresa.descricao && (
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-gray-600">
              {empresa.descricao}
            </p>
          )}

          {/* CONTATOS */}
          <div className="mt-6 grid gap-5 border-t border-gray-100 pt-6 sm:grid-cols-2 xl:grid-cols-3">
            {contatos.map(({ titulo, valor, icone: Icone }) => (
              <div
                key={titulo}
                className="flex min-w-0 items-start gap-3"
              >
                <div className="shrink-0 rounded-lg bg-primary/5 p-2.5 text-primary">
                  <Icone
                    size={18}
                    strokeWidth={1.7}
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-500">{titulo}</p>

                  <p className="mt-1 wrap-break-word text-sm font-medium">
                    {valor || "Não informado"}
                  </p>
                </div>
              </div>
            ))}

            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/5 p-2.5 text-primary">
                <Store
                  size={18}
                  strokeWidth={1.7}
                />
              </div>

              <div>
                <p className="text-xs text-gray-500">Modalidade</p>

                <p className="mt-1 text-sm font-medium">
                  {modalidades[empresa.modalidade] ?? "Catálogo comercial"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* INDICADORES */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-5">
        {indicadores.filter((item) => podeAcessar(item.rota)).map(({ titulo, valor, descricao, icone: Icone, rota }) => (
          <Link
            key={titulo}
            to={rota}
            className="group min-w-0 rounded-2xl border border-gray-200 bg-white p-4 transition-all hover:border-primary/30 hover:shadow-md md:p-5"
          >
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-primary/10 p-3 text-primary">
                <Icone
                  size={23}
                  strokeWidth={1.7}
                />
              </div>

              <ArrowUpRight
                size={18}
                className="text-gray-300 transition-colors group-hover:text-primary"
              />
            </div>

            <p className="mt-5 text-sm text-gray-500">{titulo}</p>

            <p className="mt-1 text-3xl font-semibold tracking-tight">
              {valor}
            </p>

            <p className="mt-2 text-xs leading-relaxed text-gray-400">
              {descricao}
            </p>
          </Link>
        ))}
      </div>

      {/* APARÊNCIA E FUNCIONALIDADES */}
      <div className="grid gap-5 xl:grid-cols-2">
        {/* IDENTIDADE VISUAL */}
        <div className="min-w-0 space-y-5 rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Palette
                size={20}
                className="text-primary"
              />
              <h2 className="font-semibold">Identidade visual</h2>
            </div>

            {pode("identidade_visual") && (
<Link
              to="/admin/aparencia"
              className="text-xs font-medium text-primary hover:underline"
            >
              Personalizar
            </Link>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4 sm:grid-cols-5">
            {cores.map((cor) => (
              <div
                key={cor.nome}
                className="min-w-0"
              >
                <div
                  className="h-14 w-full rounded-xl border border-black/5 shadow-sm"
                  style={{ backgroundColor: cor.valor }}
                />

                <p className="mt-2 text-xs font-medium">{cor.nome}</p>

                <p className="mt-1 break-all text-[10px] uppercase text-gray-500">
                  {cor.valor}
                </p>
              </div>
            ))}
          </div>

          {/* TIPOGRAFIA */}
          <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
            <p className="text-xs text-gray-500">Tipografia do catálogo</p>

            <p
              className="mt-3 text-3xl font-semibold"
              style={{ fontFamily: identidade.fonte }}
            >
              Aa Bb Cc
            </p>

            <p className="mt-2 text-sm font-medium">{identidade.fonte}</p>
          </div>

          {/* PRÉVIA DE BOTÕES */}
          <div className="space-y-3">
            <p className="text-xs text-gray-500">Prévia dos elementos</p>

            <div className="flex flex-wrap gap-3">
              <span className="rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white">
                Botão primário
              </span>

              <span className="rounded-xl border border-primary px-5 py-3 text-sm font-medium text-primary">
                Botão secundário
              </span>
            </div>
          </div>
        </div>

        {/* FUNCIONALIDADES */}
        <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings
                size={20}
                className="text-primary"
              />
              <h2 className="font-semibold">Funcionalidades</h2>
            </div>

            {pode("funcionalidades") && (
<Link
              to="/admin/funcionalidades"
              className="text-xs font-medium text-primary hover:underline"
            >
              Configurar
            </Link>
            )}
          </div>

          <div className="divide-y divide-gray-100">
            {recursos.map((recurso) => (
              <div
                key={recurso.nome}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3">
                  {recurso.ativo ? (
                    <CheckCircle2
                      size={18}
                      className="shrink-0 text-green-600"
                    />
                  ) : (
                    <CircleMinus
                      size={18}
                      className="shrink-0 text-gray-400"
                    />
                  )}

                  <span className="text-sm">{recurso.nome}</span>
                </div>

                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                    recurso.ativo
                      ? "bg-green-50 text-green-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {recurso.ativo ? "Habilitado" : "Desabilitado"}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
            {empresa.permiteEntrega && (
              <span className="rounded-lg bg-primary/5 px-3 py-2 text-xs font-medium text-primary">
                Entrega disponível
              </span>
            )}

            {empresa.permiteRetirada && (
              <span className="rounded-lg bg-primary/5 px-3 py-2 text-xs font-medium text-primary">
                Retirada disponível
              </span>
            )}

            {!empresa.permiteEntrega && !empresa.permiteRetirada && (
              <span className="text-xs text-gray-500">
                Nenhuma modalidade de recebimento habilitada.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ACESSO RÁPIDO */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Acesso rápido</h2>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {acessosRapidos.filter((item) => podeAcessar(item.rota)).map(({ titulo, descricao, icone: Icone, rota }) => (
            <Link
              key={titulo}
              to={rota}
              className="group flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 transition-all hover:border-primary/30 hover:shadow-sm"
            >
              <div className="shrink-0 rounded-xl bg-primary/10 p-3 text-primary">
                <Icone
                  size={21}
                  strokeWidth={1.7}
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{titulo}</p>

                <p className="mt-1 text-xs text-gray-500">{descricao}</p>
              </div>

              <ChevronRight
                size={17}
                className="shrink-0 text-gray-300 transition-transform group-hover:translate-x-1 group-hover:text-primary"
              />
            </Link>
          ))}
        </div>
      </div>

      {/* RODAPÉ */}
      <div className="border-t border-gray-200 pt-5 text-center">
        <p className="text-xs text-gray-400">
          Catálogo A7 • Painel administrativo
        </p>
      </div>
    </section>
  );
}

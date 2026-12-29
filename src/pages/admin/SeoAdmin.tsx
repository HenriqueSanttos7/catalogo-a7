import { useState } from "react";
import {
  Globe,
  Save,
  RotateCcw,
  ImageOff,
  Search,
  Link2,
  Info,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { useEmpresaStore } from "../../stores/empresaStore";
import { useAcessoAdmin } from "../../hooks/useAcessoAdmin";
import { useProdutos } from "../../hooks/useProdutos";
import { useCategoriasStore } from "../../stores/categoriasStore";
import type { ConfiguracaoSeo } from "../../types/Empresa";
import {
  imagemPublica,
  normalizarDominio,
  obterConfiguracaoSeo,
  resolverSeo,
  rotaProduto,
  seoPadrao,
} from "../../utils/seoCatalogo";

const classeInput =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary";

function FotoPrevia({ src, alt }: { src?: string; alt: string }) {
  const [falhou, setFalhou] = useState(false);
  return src && !falhou ? (
    <img
      src={src}
      alt={alt}
      onError={() => setFalhou(true)}
      referrerPolicy="no-referrer"
      className="aspect-[1.91/1] w-full bg-gray-50 object-contain"
    />
  ) : (
    <div className="flex aspect-[1.91/1] w-full flex-col items-center justify-center gap-2 bg-gray-50 p-4 text-center text-xs text-gray-500">
      <ImageOff
        size={30}
        className="text-gray-400"
      />
      {src
        ? "Imagem não pôde ser carregada"
        : "Nenhuma imagem pública definida"}
    </div>
  );
}

export default function SeoAdmin() {
  const empresa = useEmpresaStore((s) => s.configuracoes);
  const produtos = useProdutos();
  const categorias = useCategoriasStore((s) => s.categorias);
  const { pode } = useAcessoAdmin();
  const [dados, setDados] = useState(() => obterConfiguracaoSeo(empresa));
  const [produtoPrevia, setProdutoPrevia] = useState("");
  const [erro, setErro] = useState("");
  const atual = obterConfiguracaoSeo(empresa);
  const alterado = JSON.stringify(dados) !== JSON.stringify(atual);
  const dominio = normalizarDominio(dados.dominioPublico);
  const dominioInvalido = Boolean(dados.dominioPublico.trim() && !dominio);
  const imagemInvalida = Boolean(
    dados.imagemCompartilhamento.trim() &&
    !imagemPublica(
      dados.imagemCompartilhamento,
      dominio ?? window.location.origin
    )
  );
  const produto = produtos.find((p) => String(p.id) === produtoPrevia);
  const previa = resolverSeo({
    empresa: { ...empresa, seo: dados },
    produtos,
    categorias,
    pathname: produto ? rotaProduto(produto) : "/",
    origemAtual: window.location.origin,
    desenvolvimento: false,
  });

  function atualizar<K extends keyof ConfiguracaoSeo>(
    campo: K,
    valor: ConfiguracaoSeo[K]
  ) {
    setDados((anterior) => ({ ...anterior, [campo]: valor }));
    setErro("");
  }

  function salvar() {
    if (!pode("seo")) {
      toast.error("Sem permissão para configurar SEO.");
      return;
    }
    if (dominioInvalido || (dados.permitirIndexacao && !dominio)) {
      setErro(
        "Informe o domínio público HTTPS, sem caminho, para permitir indexação."
      );
      return;
    }
    if (imagemInvalida) {
      setErro(
        "Informe uma imagem por URL HTTPS ou caminho público iniciado por / (JPG ou PNG recomendado)."
      );
      return;
    }
    const seo: ConfiguracaoSeo = {
      nomeSite: dados.nomeSite.trim(),
      tituloInicio: dados.tituloInicio.trim(),
      descricao: dados.descricao.trim(),
      imagemCompartilhamento: dados.imagemCompartilhamento.trim(),
      dominioPublico: dominio ?? "",
      permitirIndexacao: dados.permitirIndexacao,
    };
    const store = useEmpresaStore.getState();
    const anterior = store.configuracoes;
    try {
      // Mescla apenas SEO: não substitui outras configurações da empresa.
      store.salvarConfiguracoes({ ...anterior, seo });
      setDados(seo);
      setErro("");
      toast.success("Configurações de SEO salvas!");
    } catch {
      try {
        store.salvarConfiguracoes(anterior);
      } catch {
        /* armazenamento indisponível */
      }
      setErro("Não foi possível salvar. Verifique o armazenamento local.");
    }
  }

  if (!pode("seo"))
    return <p className="text-sm text-gray-500">Acesso restrito.</p>;

  return (
    <section className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-primary/10 p-3 text-primary">
            <Globe
              size={24}
              aria-hidden="true"
            />
          </span>
          <div>
            <h1 className="text-2xl font-semibold md:text-3xl">
              SEO e divulgação
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Configure como o catálogo será apresentado nas buscas e nos links
              compartilhados.
            </p>
          </div>
        </div>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <Search
                size={19}
                className="text-primary"
              />{" "}
              Identificação do catálogo
            </h2>
            <label className="block space-y-2 text-sm font-medium">
              <span>Nome do site</span>
              <input
                value={dados.nomeSite}
                maxLength={80}
                onChange={(e) => atualizar("nomeSite", e.target.value)}
                placeholder={empresa.nome}
                className={classeInput}
              />
              <span className="block text-xs font-normal text-gray-500">
                Usado no final dos títulos de produtos e categorias.
              </span>
            </label>
            <label className="block space-y-2 text-sm font-medium">
              <span className="flex items-center justify-between gap-2">
                Título da página inicial{" "}
                <span className="text-xs font-normal text-gray-500">
                  {dados.tituloInicio.length}/100
                </span>
              </span>
              <input
                value={dados.tituloInicio}
                maxLength={100}
                onChange={(e) => atualizar("tituloInicio", e.target.value)}
                placeholder={dados.nomeSite || empresa.nome}
                className={classeInput}
              />
            </label>
            <label className="block space-y-2 text-sm font-medium">
              <span className="flex items-center justify-between gap-2">
                Descrição do catálogo{" "}
                <span className="text-xs font-normal text-gray-500">
                  {dados.descricao.length}/200
                </span>
              </span>
              <textarea
                rows={4}
                value={dados.descricao}
                maxLength={200}
                onChange={(e) => atualizar("descricao", e.target.value)}
                placeholder={empresa.descricao}
                className={classeInput}
              />
              <span className="block text-xs font-normal text-gray-500">
                Produtos usam sua descrição cadastrada. Campos vazios usam as
                informações da empresa.
              </span>
            </label>
          </div>
          <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <Link2
                size={19}
                className="text-primary"
              />{" "}
              Links e compartilhamento
            </h2>
            <label className="block space-y-2 text-sm font-medium">
              <span>Domínio público</span>
              <input
                type="text"
                inputMode="url"
                autoComplete="off"
                maxLength={300}
                value={dados.dominioPublico}
                onChange={(e) => atualizar("dominioPublico", e.target.value)}
                placeholder="https://catalogo.suaempresa.com.br"
                aria-invalid={dominioInvalido}
                className={classeInput}
              />
              {dominioInvalido ? (
                <span className="block text-xs text-red-600">
                  Use HTTPS e somente o domínio, sem páginas ou parâmetros.
                </span>
              ) : (
                <span className="block text-xs font-normal text-gray-500">
                  Opcional durante testes. Informe o domínio real quando estiver
                  publicado.
                </span>
              )}
            </label>
            <label className="block space-y-2 text-sm font-medium">
              <span>Imagem padrão de compartilhamento</span>
              <input
                value={dados.imagemCompartilhamento}
                maxLength={1000}
                onChange={(e) =>
                  atualizar("imagemCompartilhamento", e.target.value)
                }
                placeholder="/seo/compartilhamento.jpg"
                aria-invalid={imagemInvalida}
                className={classeInput}
              />
              {imagemInvalida ? (
                <span className="block text-xs text-red-600">
                  Use caminho público ou URL HTTPS de uma imagem compatível.
                </span>
              ) : (
                <span className="block text-xs font-normal text-gray-500">
                  Recomendado: JPG ou PNG, 1200 × 630 px. Use imagem da pasta
                  public ou um endereço HTTPS. Produtos usam primeiro sua foto
                  pública.
                </span>
              )}
            </label>
            <div className="flex items-start justify-between gap-4 border-t border-gray-100 pt-4">
              <div>
                <label
                  htmlFor="indexacao-seo"
                  className="text-sm font-medium"
                >
                  Permitir indexação das páginas públicas
                </label>
                <p className="mt-1 text-xs text-gray-500">
                  Desativada por padrão. Ative apenas quando o catálogo estiver
                  pronto para publicação. Rotas administrativas e privadas
                  permanecem noindex.
                </p>
              </div>
              <input
                id="indexacao-seo"
                type="checkbox"
                checked={dados.permitirIndexacao}
                onChange={(e) =>
                  atualizar("permitirIndexacao", e.target.checked)
                }
                className="mt-1 h-5 w-5 shrink-0 accent-primary"
              />
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">Pré-visualização</h2>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                Simulação
              </span>
            </div>
            <label className="block space-y-2 text-xs font-medium">
              <span>Página de exemplo</span>
              <select
                value={produtoPrevia}
                onChange={(e) => setProdutoPrevia(e.target.value)}
                className={classeInput}
              >
                <option value="">Página inicial</option>
                {produtos.slice(0, 150).map((p) => (
                  <option
                    key={p.id}
                    value={String(p.id)}
                  >
                    {p.nome}
                  </option>
                ))}
              </select>
            </label>
            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-500">
                Resultado de busca
              </p>
              <div className="space-y-1 rounded-xl border border-gray-200 p-4">
                <div className="flex items-center gap-2">
                  <Globe
                    size={18}
                    className="shrink-0 text-gray-500"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium">
                      {previa.nomeSite}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {previa.url}
                    </p>
                  </div>
                </div>
                <p className="break-words text-lg font-medium leading-snug text-primary">
                  {previa.titulo}
                </p>
                <p className="break-words text-xs leading-relaxed text-gray-500">
                  {previa.descricao}
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-500">
                Link compartilhado (modelo)
              </p>
              <div className="overflow-hidden rounded-xl border border-gray-200">
                <FotoPrevia
                  key={previa.imagem ?? "sem-imagem"}
                  src={previa.imagem}
                  alt={previa.imagemAlt ?? previa.nomeSite}
                />
                <div className="space-y-1 border-t border-gray-100 bg-gray-50 p-4">
                  <p className="break-words text-sm font-semibold">
                    {previa.titulo}
                  </p>
                  <p className="break-words text-xs text-gray-500">
                    {previa.descricao}
                  </p>
                  <p className="truncate text-xs text-gray-500">
                    {previa.url
                      ? new URL(previa.url).hostname
                      : previa.nomeSite}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <CheckCircle2
                size={15}
                className="text-primary"
              />
              <span>
                {previa.robots === "index, follow"
                  ? "Preparado para indexação em produção"
                  : "Indexação desativada"}
              </span>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 text-sm">
            <Info
              size={19}
              className="mt-0.5 shrink-0 text-primary"
            />
            <div>
              <p className="font-medium">A prévia é apenas local</p>
              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                As tags são atualizadas no navegador. Para mecanismos de busca e
                prévias do WhatsApp, o backend deverá entregar os metadados já
                no HTML inicial e hospedar as imagens em endereços públicos.
              </p>
            </div>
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
            setDados({ ...seoPadrao });
            setErro("");
          }}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium"
        >
          <RotateCcw size={17} /> Restaurar padrão
        </button>
        <button
          type="button"
          disabled={!alterado || dominioInvalido || imagemInvalida}
          onClick={salvar}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
        >
          <Save size={18} /> Salvar alterações
        </button>
      </div>
    </section>
  );
}

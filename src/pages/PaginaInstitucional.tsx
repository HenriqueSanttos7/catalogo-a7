import { Building2, ChevronRight, Clock, FileText, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useEmpresaStore } from "../stores/empresaStore";
import ConteudoInstitucional from "../components/institucional/ConteudoInstitucional";
import { obterConteudoInstitucional, paginasInstitucionais, type TipoPaginaInstitucional } from "../utils/paginasInstitucionais";

const icones = { sobre: Building2, privacidade: ShieldCheck, termos: FileText };

export default function PaginaInstitucional({ tipo }: { tipo: TipoPaginaInstitucional }) {
  const empresa = useEmpresaStore((state) => state.configuracoes);
  const pagina = paginasInstitucionais.find((item) => item.chave === tipo)!;
  const Icone = icones[tipo];
  const whatsapp = empresa.whatsapp.replace(/\D/g, "");
  const telefone = empresa.telefone.replace(/[^\d+]/g, "");
  const whatsappValido = /^\d{10,15}$/.test(whatsapp);
  const linkContato = "flex items-start gap-3 text-sm leading-relaxed text-gray-600 transition-colors hover:text-primary";
  const possuiContato = Boolean(empresa.email.trim() || telefone || whatsappValido || empresa.endereco.trim() || empresa.horarioFuncionamento.trim());

  return (
    <section className="mx-auto max-w-6xl space-y-6 pb-4">
      <nav aria-label="Caminho da página" className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
        <Link to="/" className="hover:text-primary">Início</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page" className="text-primary">{pagina.titulo}</span>
      </nav>

      <div className="rounded-2xl border border-gray-200 bg-white px-5 py-7 sm:px-8 sm:py-9">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Icone size={28} strokeWidth={1.7} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{pagina.titulo}</h1>
            <p className="mt-1 text-sm text-gray-500">{empresa.nome}</p>
          </div>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article className="min-w-0 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
          {tipo === "sobre" && empresa.logo && (
            <div className="mb-6 flex items-center gap-4 border-b border-gray-200 pb-6">
              <img src={empresa.logo} alt={empresa.nome} className="h-16 w-16 rounded-xl bg-white p-2 object-contain" />
              <div className="min-w-0">
                <p className="break-words text-xl font-semibold text-primary">{empresa.nome}</p>
                {empresa.segmento.trim() && <p className="mt-1 text-sm text-gray-500">{empresa.segmento}</p>}
              </div>
            </div>
          )}
          {tipo !== "sobre" && !empresa.paginasInstitucionais?.[tipo]?.trim() && (
            <p className="mb-6 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-500">Conteúdo provisório para a versão de testes do catálogo.</p>
          )}
          <ConteudoInstitucional texto={obterConteudoInstitucional(tipo, empresa)} />
          <Link to="/produtos" className="btn-slide mt-8 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium">
            Explorar produtos <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </article>

        <aside className="space-y-4">
          {possuiContato && (
            <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="font-semibold">Fale com a empresa</h2>
              {whatsappValido && (
                <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-slide flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium">
                  <MessageCircle size={18} aria-hidden="true" /> WhatsApp
                </a>
              )}
              {telefone && <a href={`tel:${telefone}`} className={linkContato}><Phone size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />{empresa.telefone}</a>}
              {empresa.email.trim() && <a href={`mailto:${empresa.email.trim()}`} className={linkContato}><Mail size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" /><span className="min-w-0 break-all">{empresa.email}</span></a>}
              {empresa.endereco.trim() && (
                <div className="flex items-start gap-3 text-sm leading-relaxed text-gray-600"><MapPin size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" /><span className="whitespace-pre-line">{empresa.endereco}</span></div>
              )}
              {empresa.horarioFuncionamento.trim() && (
                <div className="flex items-start gap-3 text-sm leading-relaxed text-gray-600"><Clock size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" /><span className="whitespace-pre-line">{empresa.horarioFuncionamento}</span></div>
              )}
            </section>
          )}

          <nav aria-label="Outras informações" className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="font-semibold">Informações</h2>
            {paginasInstitucionais.map((item) => (
              <Link key={item.chave} to={item.rota} aria-current={item.chave === tipo ? "page" : undefined} className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${item.chave === tipo ? "bg-primary/10 font-medium text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-primary"}`}>
                {item.titulo}<ChevronRight size={15} aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </aside>
      </div>
    </section>
  );
}

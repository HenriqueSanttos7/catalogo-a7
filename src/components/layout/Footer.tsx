import { Phone, Mail, Clock, MapPin } from "lucide-react";
import { FaInstagram, FaFacebookF, FaWhatsapp } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useEmpresaStore } from "../../stores/empresaStore";

export default function Footer() {
  const anoAtual = new Date().getFullYear();
  const empresa = useEmpresaStore((state) => state.configuracoes);

  const navegacao = [
    { nome: "Início", rota: "/" },
    { nome: "Categorias", rota: "/categorias" },
    { nome: "Todos os produtos", rota: "/produtos" },
    { nome: "Novidades", rota: "/novidades" },
    { nome: "Destaques", rota: "/destaques" },
  ];

  const informacoes = [
    { nome: "Sobre a empresa", rota: "/sobre" },
    { nome: "Política de privacidade", rota: "/privacidade" },
    { nome: "Termos de uso", rota: "/termos" },
  ];

  return (
    <footer className="mt-16 border-t border-gray-200 bg-white">
      {/* CONTEÚDO PRINCIPAL */}
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* IDENTIDADE DA EMPRESA */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3" aria-label={empresa.nome}>
              <img src="/catalogo-a7.svg" alt="" className="h-10 w-10 shrink-0 object-contain" />

              <span className="text-2xl text-primary font-semibold tracking-tight">{empresa.nome}</span>
            </Link>

            <p className="mt-4 max-w-xs text-base leading-relaxed text-gray-500">Explore nossos produtos e monte seu pedido de forma simples e prática.</p>

            {/* REDES SOCIAIS */}
            <div className="mt-5 flex items-center gap-3">
              <button type="button" aria-label="Instagram" className="rounded-full border border-gray-200 p-3 transition-colors hover:border-primary hover:text-primary">
                <FaInstagram size={19} />
              </button>

              <button type="button" aria-label="Facebook" className="rounded-full border border-gray-200 p-3 transition-colors hover:border-primary hover:text-primary">
                <FaFacebookF size={19} />
              </button>

              <button type="button" aria-label="WhatsApp" className="rounded-full border border-gray-200 p-3 transition-colors hover:border-primary hover:text-primary">
                <FaWhatsapp size={19} />
              </button>
            </div>
          </div>

          {/* NAVEGAÇÃO */}
          <div>
            <h3 className="mb-5 font-semibold text-xl">Navegação</h3>

            <ul className="space-y-3">
              {navegacao.map((item) => (
                <li key={item.rota}>
                  <Link to={item.rota} className="text-base text-gray-500 transition-colors hover:text-primary-hover">
                    {item.nome}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ATENDIMENTO */}
          <div>
            <h3 className="mb-5 font-semibold text-xl">Atendimento</h3>

            <div className="space-y-4 text-base text-gray-500">
              <div className="flex items-center gap-3">
                <Phone size={18} strokeWidth={1.5} className="shrink-0" />
                <span>{empresa.telefone}</span>
              </div>

              <div className="flex items-center gap-3">
                <Mail size={18} strokeWidth={1.5} className="shrink-0" />
                <span className="break-all">{empresa.email}</span>
              </div>

              <div className="flex items-start gap-3">
                <Clock size={18} strokeWidth={1.5} className="shrink-0" />

                <div>{empresa.horarioFuncionamento}</div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={18} strokeWidth={1.5} className="shrink-0" />

                <div className="whitespace-pre-line">{empresa.endereco}</div>
              </div>
            </div>
          </div>

          {/* INFORMAÇÕES */}
          <div>
            <h3 className="mb-5 font-semibold text-xl">Informações</h3>

            <ul className="space-y-3">
              {informacoes.map((item) => (
                <li key={item.rota}>
                  <Link to={item.rota} className="text-base text-gray-500 transition-colors hover:text-primary-hover">
                    {item.nome}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* BARRA INFERIOR */}
      <div className="border-t border-gray-200 bg-background">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-center md:flex-row lg:px-8">
          <p className="text-sm text-gray-500">© {anoAtual} Catálogo A7. Todos os direitos reservados.</p>

          <p className="flex items-center gap-2 text-sm text-gray-500">
            Desenvolvido por
            <a href="https://www.siahonline.com.br" target="_blank" rel="noopener noreferrer" className="font-bold text-primary-hover hover:underline">
              SIAH Software e Serviços
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

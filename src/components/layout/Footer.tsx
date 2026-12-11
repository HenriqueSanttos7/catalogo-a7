import { Phone, Mail, Clock, MapPin } from "lucide-react";
import { FaInstagram, FaFacebookF, FaWhatsapp } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useEmpresaStore } from "../../stores/empresaStore";

function obterLinkRede(
  valor: string | undefined,
  rede: "instagram" | "facebook"
) {
  const entrada = valor?.trim();
  if (!entrada) return undefined;

  if (/^https?:\/\//i.test(entrada)) return entrada;

  if (/^(?:www\.)?(?:instagram\.com|facebook\.com)\//i.test(entrada)) {
    return `https://${entrada}`;
  }

  const endereco = entrada.replace(/^@/, "");
  const host = rede === "instagram" ? "www.instagram.com" : "www.facebook.com";

  return `https://${host}/${endereco.replace(/^\/+|\/+$/g, "")}`;
}

export default function Footer() {
  const anoAtual = new Date().getFullYear();
  const empresa = useEmpresaStore((state) => state.configuracoes);
  const telefoneLink = empresa.telefone.replace(/[^\d+]/g, "");
  const whatsapp = empresa.whatsapp.replace(/\D/g, "");
  const whatsappLink = /^\d{10,15}$/.test(whatsapp)
    ? `https://wa.me/${whatsapp}`
    : undefined;
  const instagramLink = obterLinkRede(
    empresa.redesSociais.instagram,
    "instagram"
  );
  const facebookLink = obterLinkRede(empresa.redesSociais.facebook, "facebook");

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
            <Link
              to="/"
              className="inline-flex items-center gap-3"
              aria-label={empresa.nome}
            >
              {empresa.logo && (
                <img
                  src={empresa.logo}
                  alt={empresa.nome}
                  className="h-10 w-10 shrink-0 object-contain"
                />
              )}

              <span className="text-2xl text-primary font-semibold tracking-tight">
                {empresa.nome}
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-base leading-relaxed text-gray-500">
              {empresa.descricao}
            </p>

            {/* REDES SOCIAIS */}
            <div className="mt-5 flex items-center gap-3">
              {instagramLink && (
                <a
                  href={instagramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="rounded-full border border-gray-200 p-3 transition-colors hover:border-primary hover:text-primary"
                >
                  <FaInstagram size={19} />
                </a>
              )}

              {facebookLink && (
                <a
                  href={facebookLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="rounded-full border border-gray-200 p-3 transition-colors hover:border-primary hover:text-primary"
                >
                  <FaFacebookF size={19} />
                </a>
              )}

              {whatsappLink && (
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="rounded-full border border-gray-200 p-3 transition-colors hover:border-primary hover:text-primary"
                >
                  <FaWhatsapp size={19} />
                </a>
              )}
            </div>
          </div>

          {/* NAVEGAÇÃO */}
          <div>
            <h3 className="mb-5 font-semibold text-xl">Navegação</h3>

            <ul className="space-y-3">
              {navegacao.map((item) => (
                <li key={item.rota}>
                  <Link
                    to={item.rota}
                    className="text-base text-gray-500 transition-colors hover:text-primary-hover"
                  >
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
              {empresa.telefone && (
                <div className="flex items-center gap-3">
                  <a
                    href={`tel:${telefoneLink}`}
                    aria-label={`Ligar para ${empresa.telefone}`}
                    className="shrink-0 transition-colors hover:text-primary"
                  >
                    <Phone
                      size={18}
                      strokeWidth={1.5}
                    />
                  </a>
                  <a
                    href={`tel:${telefoneLink}`}
                    className="transition-colors hover:text-primary"
                  >
                    {empresa.telefone}
                  </a>
                </div>
              )}

              {empresa.email && (
                <div className="flex items-center gap-3">
                  <a
                    href={`mailto:${empresa.email}`}
                    aria-label={`Enviar e-mail para ${empresa.email}`}
                    className="shrink-0 transition-colors hover:text-primary"
                  >
                    <Mail
                      size={18}
                      strokeWidth={1.5}
                    />
                  </a>
                  <a
                    href={`mailto:${empresa.email}`}
                    className="break-all transition-colors hover:text-primary"
                  >
                    {empresa.email}
                  </a>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Clock
                  size={18}
                  strokeWidth={1.5}
                  className="shrink-0"
                />

                <div>{empresa.horarioFuncionamento}</div>
              </div>

              {empresa.endereco && (
                <div className="flex items-start gap-3">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(empresa.endereco)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ver endereço no mapa: ${empresa.endereco}`}
                    className="shrink-0 transition-colors hover:text-primary"
                  >
                    <MapPin
                      size={18}
                      strokeWidth={1.5}
                    />
                  </a>

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(empresa.endereco)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="whitespace-pre-line transition-colors hover:text-primary"
                  >
                    {empresa.endereco}
                  </a>
                </div>
              )}

              {whatsappLink && (
                <div className="flex items-center gap-3">
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Conversar pelo WhatsApp"
                    className="shrink-0 transition-colors hover:text-primary"
                  >
                    <FaWhatsapp size={18} />
                  </a>
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-primary"
                  >
                    WhatsApp
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* INFORMAÇÕES */}
          <div>
            <h3 className="mb-5 font-semibold text-xl">Informações</h3>

            <ul className="space-y-3">
              {informacoes.map((item) => (
                <li key={item.rota}>
                  <Link
                    to={item.rota}
                    className="text-base text-gray-500 transition-colors hover:text-primary-hover"
                  >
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
          <p className="text-sm text-gray-500">
            © {anoAtual} Catálogo A7. Todos os direitos reservados.
          </p>

          <p className="flex items-center gap-2 text-sm text-gray-500">
            Desenvolvido por
            <a
              href="https://www.siahonline.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-primary-hover hover:underline"
            >
              SIAH Software e Serviços
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

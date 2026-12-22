import { useState } from "react";
import { FileText, RotateCcw } from "lucide-react";
import type { Empresa } from "../../types/Empresa";
import ConteudoInstitucional from "../institucional/ConteudoInstitucional";
import { conteudoPadrao, obterConteudoInstitucional, paginasInstitucionais, type TipoPaginaInstitucional } from "../../utils/paginasInstitucionais";

interface Props {
  dados: Empresa;
  onChange: (tipo: TipoPaginaInstitucional, texto: string | undefined) => void;
}

export default function EditorPaginasInstitucionais({ dados, onChange }: Props) {
  const [tipo, setTipo] = useState<TipoPaginaInstitucional>("sobre");
  const titulo = paginasInstitucionais.find((pagina) => pagina.chave === tipo)!.titulo;
  const texto = dados.paginasInstitucionais?.[tipo] ?? conteudoPadrao(tipo, dados);

  return (
    <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 lg:col-span-2">
      <div>
        <h2 className="flex items-center gap-2 font-semibold"><FileText size={19} aria-hidden="true" /> Páginas institucionais</h2>
        <p className="mt-1 text-sm text-gray-500">Edite as informações acessíveis pelo rodapé do catálogo.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {paginasInstitucionais.map((pagina) => (
          <button type="button" key={pagina.chave} aria-pressed={tipo === pagina.chave} onClick={() => setTipo(pagina.chave)} className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${tipo === pagina.chave ? "border-primary bg-primary/10 text-primary" : "border-gray-200 text-gray-500 hover:text-primary"}`}>
            {pagina.titulo}
          </button>
        ))}
      </div>

      {tipo !== "sobre" && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">O texto padrão é um modelo para testes. Revise e personalize conforme o funcionamento real da empresa, o tratamento de dados e a futura integração com o A7 antes de publicar.</p>}

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <div className="space-y-3">
          <label htmlFor="conteudo-institucional" className="block text-sm font-medium">{titulo}</label>
          <textarea id="conteudo-institucional" value={texto} onChange={(e) => onChange(tipo, e.target.value)} rows={15} maxLength={20000} className="min-h-56 w-full resize-y rounded-xl border border-gray-200 bg-white p-4 font-sans text-sm leading-6 outline-none focus:border-primary" />
          <p className="text-xs text-gray-500">Use ## antes de um título e uma linha em branco entre parágrafos. Deixe em branco para utilizar o modelo padrão.</p>
          <button type="button" onClick={() => onChange(tipo, undefined)} className="flex items-center gap-2 text-sm text-primary hover:underline"><RotateCcw size={15} aria-hidden="true" /> Restaurar texto padrão</button>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-medium">Pré-visualização</p>
          <div className="max-h-[520px] overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
            <h3 className="mb-4 border-b border-gray-200 pb-3 text-xl font-bold text-primary">{titulo}</h3>
            <ConteudoInstitucional texto={obterConteudoInstitucional(tipo, dados)} />
          </div>
        </div>
      </div>

      <p className="text-xs text-gray-500">Clique em Salvar alterações no final da página para aplicar ao catálogo.</p>
    </section>
  );
}

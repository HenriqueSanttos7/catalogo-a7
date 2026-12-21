import { Moon, RotateCcw } from "lucide-react";
import type { CSSProperties } from "react";
import type { Empresa, ConfiguracaoModoDark } from "../../types/Empresa";
import { camposModoDark, modoDarkPadrao, obterModoDark, resolverModoDark } from "../../utils/configuracaoModoDark";

interface Props {
  dados: Empresa;
  onChange: (tema: ConfiguracaoModoDark) => void;
}

export default function ConfiguracaoModoDarkPainel({ dados, onChange }: Props) {
  const tema = obterModoDark(dados.modoDark);
  const previa = resolverModoDark(dados);

  return (
    <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 xl:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-semibold"><Moon size={19} /> Tema escuro</h2>
          <p className="mt-1 text-sm text-gray-500">Personalize as cores usadas quando o cliente ativa o modo dark.</p>
        </div>
        <button type="button" onClick={() => onChange({ ...modoDarkPadrao })} className="flex items-center gap-2 text-sm text-primary hover:underline">
          <RotateCcw size={16} /> Restaurar cores do dark
        </button>
      </div>

      <label className="flex items-start gap-3 rounded-xl border border-gray-200 p-4">
        <input type="checkbox" checked={tema.herdarCores} onChange={(e) => onChange({ ...tema, herdarCores: e.target.checked })} className="mt-1 h-4 w-4 accent-primary" />
        <span className="space-y-1">
          <span className="block text-sm font-medium">Usar cores da identidade visual</span>
          <span className="block text-xs text-gray-500">Acompanha as cores primária e secundária do tema claro. Desative para personalizar também os botões e os destaques do modo escuro.</span>
        </span>
      </label>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="divide-y divide-gray-100">
          {camposModoDark.map(({ chave, nome }, i) => {
            const herdada = i < 4 && tema.herdarCores;
            const valor = herdada ? previa[chave] : tema[chave];
            return (
              <label key={chave} className="flex items-center justify-between gap-3 py-2.5">
                <span className="text-sm">{nome}{herdada && <span className="ml-2 text-xs text-gray-500">(automática)</span>}</span>
                <span className="flex shrink-0 items-center gap-2">
                  <input type="color" value={valor} disabled={herdada} onChange={(e) => onChange({ ...tema, [chave]: e.target.value })} className="h-9 w-11 cursor-pointer rounded-lg border border-gray-200 bg-white p-1 disabled:cursor-not-allowed disabled:opacity-50" />
                  <span className="w-16 font-mono text-xs text-gray-500">{valor.toUpperCase()}</span>
                </span>
              </label>
            );
          })}
        </div>

        <div className="space-y-3 lg:sticky lg:top-24">
          <p className="text-sm font-medium">Pré-visualização do modo escuro</p>
          <div className="overflow-hidden rounded-2xl border p-4" style={{ backgroundColor: previa.background, color: previa.foreground, borderColor: previa.border }}>
            <div className="flex items-center gap-3 rounded-xl border p-3" style={{ backgroundColor: previa.surface, borderColor: previa.border }}>
              {dados.logo && <img src={dados.logo} alt="" className="h-9 w-9 rounded-md object-contain p-1" style={{ backgroundColor: "#f5f7fa" }} />}
              <span className="font-semibold" style={{ color: previa.destaque }}>{dados.nome}</span>
              <Moon size={19} className="ml-auto" />
            </div>
            <div className="mt-3 rounded-lg border px-3 py-2 text-sm" style={{ backgroundColor: previa.raised, color: previa.muted, borderColor: previa.border }}>Buscar produtos...</div>
            <div className="mt-4 overflow-hidden rounded-xl border" style={{ backgroundColor: previa.surface, borderColor: previa.border }}>
              <div className="px-2 py-2 text-center text-xs font-bold" style={{ backgroundImage: `linear-gradient(90deg, ${previa.primary}, ${previa.fimDegrade})`, color: previa.textoBotao }}>OFERTA EXCLUSIVA SITE</div>
              <div className="space-y-2 p-4">
                <p className="text-xs" style={{ color: previa.muted }}>Marca exemplo · Cód. 000123</p>
                <p className="font-medium">Produto demonstrativo</p>
                <p className="text-xs line-through" style={{ color: previa.muted }}>R$ 159,90</p>
                <p className="text-2xl font-bold" style={{ color: previa.destaque }}>R$ 149,90 <span className="text-xs font-normal" style={{ color: previa.muted }}>no PIX</span></p>
                <div className="a7-previa-dark-botao rounded-lg py-3 text-center text-sm font-medium" style={{ "--a7-preview-button": previa.primary, "--a7-preview-button-text": previa.textoBotao, "--a7-preview-hover": previa.primaryHover, "--a7-preview-hover-text": previa.textoHover } as CSSProperties}>Adicionar ao carrinho</div>
              </div>
            </div>
          </div>

          {previa.avisos.length > 0 ? (
            <div role="status" className="space-y-1 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <p className="font-semibold">Atenção ao contraste</p>
              {previa.avisos.map((aviso) => <p key={aviso}>{aviso}</p>)}
            </div>
          ) : (
            <p className="text-xs text-green-700">Contraste dos textos adequado nas superfícies da prévia.</p>
          )}
          <p className="text-xs text-gray-500">O texto dos botões muda automaticamente entre branco e preto. Os destaques e o degradê podem receber ajustes de contraste. Salve as alterações para aplicar ao catálogo.</p>
        </div>
      </div>
    </div>
  );
}

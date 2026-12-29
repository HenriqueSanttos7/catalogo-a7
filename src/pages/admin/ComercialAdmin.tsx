import { useState } from "react";
import { Scale, Save, RotateCcw, Info } from "lucide-react";
import { toast } from "sonner";
import { useEmpresaStore } from "../../stores/empresaStore";
import { useAcessoAdmin } from "../../hooks/useAcessoAdmin";
import { comercialPadrao, obterConfiguracaoComercial } from "../../utils/regrasComerciais";

const input = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary";

export default function ComercialAdmin() {
  const empresa = useEmpresaStore((s) => s.configuracoes);
  const { pode } = useAcessoAdmin();
  const [dados, setDados] = useState(() => obterConfiguracaoComercial(empresa.comercial));
  const [erro, setErro] = useState("");
  const config = obterConfiguracaoComercial(dados);
  const alterado = JSON.stringify(dados) !== JSON.stringify(obterConfiguracaoComercial(empresa.comercial));

  function salvar() {
    if (!pode("configurar_comercial")) return;
    if (!Number.isFinite(dados.valorMinimoPedido) || dados.valorMinimoPedido < 0 || !Number.isSafeInteger(Math.round(dados.valorMinimoPedido * 100))) {
      setErro("Informe um valor mínimo válido.");
      return;
    }
    const store = useEmpresaStore.getState();
    const anterior = store.configuracoes;
    try {
      store.salvarConfiguracoes({ ...anterior, comercial: config });
      setDados(config);
      setErro("");
      toast.success("Regras comerciais salvas!");
    } catch {
      try { store.salvarConfiguracoes(anterior); } catch { /* armazenamento indisponível */ }
      setErro("Não foi possível salvar. Verifique o armazenamento local.");
    }
  }

  if (!pode("configurar_comercial")) return <p className="text-sm text-gray-500">Acesso restrito.</p>;

  return (
    <section className="min-w-0 space-y-6">
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-primary/10 p-3 text-primary"><Scale size={24} /></span>
        <div><h1 className="text-2xl font-semibold md:text-3xl">Regras comerciais</h1><p className="mt-1 text-sm text-gray-500">Personalize as condições para montar um pedido.</p></div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5">
          <label className="flex items-start justify-between gap-4">
            <span><span className="block text-sm font-semibold">Exibir unidade de medida</span><span className="mt-1 block text-xs text-gray-500">Ex.: R$ 25,00 / KG. Quantidades fracionadas sempre identificam a unidade.</span></span>
            <input type="checkbox" checked={dados.exibirUnidade} onChange={(e) => setDados((s) => ({ ...s, exibirUnidade: e.target.checked }))} className="h-5 w-5 shrink-0 accent-primary" />
          </label>
          <div className="border-t border-gray-100 pt-5">
            <label className="block space-y-2 text-sm font-medium">
              <span>Valor mínimo do pedido (R$)</span>
              <input type="number" min={0} step={0.01} value={dados.valorMinimoPedido} onChange={(e) => setDados((s) => ({ ...s, valorMinimoPedido: Number(e.target.value) }))} className={input} />
            </label>
            <p className="mt-2 text-xs text-gray-500">Zero desativa a regra. O subtotal é conferido antes do envio pelo WhatsApp quando todos os preços são conhecidos; caso contrário, depende de confirmação da empresa.</p>
          </div>
          <label className="block space-y-2 border-t border-gray-100 pt-5 text-sm font-medium">
            <span>Mensagem de preço sob consulta</span>
            <input maxLength={100} value={dados.mensagemPrecoConsulta} onChange={(e) => setDados((s) => ({ ...s, mensagemPrecoConsulta: e.target.value }))} placeholder={comercialPadrao.mensagemPrecoConsulta} className={input} />
          </label>
          <p className="text-xs text-gray-500">Marque preço sob consulta, quantidade mínima e incremento em Produtos → Preços e estoque.</p>
        </div>
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold">Pré-visualização</h2>
          <div className="rounded-xl border border-gray-200 p-4">
            <p className="text-sm font-medium">Produto vendido por kg</p>
            <p className="mt-2 text-lg font-bold text-primary">R$ 25,00 / KG</p>
            <p className="mt-2 text-xs text-gray-500">Mínimo: 0,5 KG · Incremento: 0,25 KG</p>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-gray-200 px-4 py-2 text-sm"><span>−</span><span>0,75 KG</span><span>+</span></div>
          </div>
          <div className="rounded-xl border border-gray-200 p-4"><p className="text-sm font-medium">Produto sem preço público</p><p className="mt-2 break-words font-semibold text-primary">{config.mensagemPrecoConsulta}</p></div>
          <p className="flex items-start gap-2 rounded-lg bg-gray-50 p-3 text-xs text-gray-500"><Info size={17} className="shrink-0 text-primary" /> Estas regras não efetuam vendas nem reservam estoque no ERP.</p>
        </div>
      </div>
      {erro && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" onClick={() => { setDados({ ...comercialPadrao }); setErro(""); }} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm"><RotateCcw size={17} /> Restaurar padrão</button>
        <button type="button" disabled={!alterado} onClick={salvar} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm text-white disabled:opacity-50"><Save size={18} /> Salvar alterações</button>
      </div>
    </section>
  );
}

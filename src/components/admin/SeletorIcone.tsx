import { useState } from "react";
import { Search } from "lucide-react";
import { iconesCategorias } from "../../utils/iconesCategorias";

interface SeletorIconeProps {
  valor: string;
  onChange: (icone: string) => void;
}

export default function SeletorIcone({ valor, onChange }: SeletorIconeProps) {
  const [busca, setBusca] = useState("");

  const lista = Object.entries(iconesCategorias).filter(([chave, item]) =>
    `${chave} ${item.nome}`
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .includes(
        busca
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, ""),
      ),
  );

  return (
    <div className="space-y-4">
      {/* BUSCA */}
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3">
        <Search size={18} className="text-gray-400" />

        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar ícone..." className="w-full bg-transparent text-sm outline-none" />
      </div>

      {/* GRADE DE ÍCONES */}
      <div className="grid max-h-72 grid-cols-4 gap-2 overflow-y-auto p-1 sm:grid-cols-6 lg:grid-cols-8">
        {lista.map(([chave, item]) => {
          const Icone = item.icone;
          const selecionado = valor === chave;

          return (
            <button key={chave} type="button" title={item.nome} aria-label={item.nome} aria-pressed={selecionado} onClick={() => onChange(chave)} className={`flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border p-2 transition-colors ${selecionado ? "border-primary bg-primary/10 text-primary" : "border-gray-200 bg-white text-gray-500 hover:border-primary hover:text-primary"}`}>
              <Icone size={25} strokeWidth={1.6} />

              <span className="w-full truncate text-center text-[10px]">{item.nome}</span>
            </button>
          );
        })}
      </div>

      {lista.length === 0 && <p className="py-5 text-center text-sm text-gray-500">Nenhum ícone encontrado.</p>}

      <p className="text-xs text-gray-400">{lista.length} ícones disponíveis</p>
    </div>
  );
}

import type { PerfilUsuario } from "./Usuario";

export type TipoAtividade =
  | "inclusao"
  | "edicao"
  | "exclusao"
  | "status"
  | "massa"
  | "csv";

export interface AutorAtividade {
  id: string;
  nome: string;
  perfil: PerfilUsuario;
}

export interface AlteracaoCampo {
  campo: string;
  rotulo: string;
  anterior: string | null;
  novo: string | null;
}

export interface AlteracaoProduto {
  id: number;
  codigo: string;
  nome: string;
  operacao: "inclusao" | "edicao" | "exclusao";
  campos: AlteracaoCampo[];
}

export interface Atividade {
  id: string;
  data: string;
  autor: AutorAtividade;
  tipo: TipoAtividade;
  produtos: AlteracaoProduto[];
}

export const rotulosAtividade: Record<TipoAtividade, string> = {
  inclusao: "Inclusão",
  edicao: "Edição",
  exclusao: "Exclusão",
  status: "Alteração de situação",
  massa: "Edição em massa",
  csv: "Importação CSV",
};

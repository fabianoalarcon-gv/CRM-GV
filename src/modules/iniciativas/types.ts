export type CategoriaIniciativa = "destaques" | "concentracoes" | "pontos_atencao";

export const CATEGORIA_INICIATIVA_LABEL: Record<CategoriaIniciativa, string> = {
  destaques: "Destaques",
  concentracoes: "Concentrações",
  pontos_atencao: "Pontos de Atenção",
};

export const CATEGORIA_INICIATIVA_OPTIONS = (
  Object.keys(CATEGORIA_INICIATIVA_LABEL) as CategoriaIniciativa[]
).map((value) => ({ value, label: CATEGORIA_INICIATIVA_LABEL[value] }));

// Limites de caracteres — iguais aos CHECKs da tabela (migration
// 20261216100000_iniciativas.sql).
export const INICIATIVA_LIMITES = {
  titulo: 60,
  iniciativa: 250,
  status: 100,
  impactoEsperado: 250,
} as const;

export interface Iniciativa {
  id: number;
  dataIniciativa: string;
  categoria: CategoriaIniciativa;
  titulo: string;
  /** Descrição da iniciativa. */
  iniciativa: string;
  status: string | null;
  impactoEsperado: string | null;
}

export interface IniciativaInput {
  dataIniciativa: string;
  categoria: CategoriaIniciativa | "";
  titulo: string;
  iniciativa: string;
  status: string;
  impactoEsperado: string;
}

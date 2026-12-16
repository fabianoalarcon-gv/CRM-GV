import { last90DaysRange } from "@/lib/date";
import type { CategoriaIniciativa, Iniciativa } from "./types";

export interface IniciativaFilters {
  busca: string;
  dataInicio: string;
  dataFim: string;
  categoria: CategoriaIniciativa | "";
}

export const EMPTY_INICIATIVA_FILTERS: IniciativaFilters = {
  busca: "",
  dataInicio: "",
  dataFim: "",
  categoria: "",
};

// Período padrão ao abrir a tela: últimos 90 dias (mesmo critério das demais
// telas com filtro de data).
export function defaultIniciativaFilters(): IniciativaFilters {
  return { busca: "", categoria: "", ...last90DaysRange() };
}

// Ignora maiúsculas e acentos ("atencao" encontra "Atenção").
function normalize(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export function applyIniciativaFilters(
  iniciativas: Iniciativa[],
  filters: IniciativaFilters,
): Iniciativa[] {
  const query = normalize(filters.busca);

  return iniciativas.filter((i) => {
    // data_iniciativa é date (YYYY-MM-DD), igual aos inputs do filtro.
    if (filters.dataInicio && i.dataIniciativa < filters.dataInicio) return false;
    if (filters.dataFim && i.dataIniciativa > filters.dataFim) return false;
    if (filters.categoria && i.categoria !== filters.categoria) return false;
    if (
      query &&
      ![i.titulo, i.iniciativa, i.status, i.impactoEsperado].some(
        (campo) => campo != null && normalize(campo).includes(query),
      )
    ) {
      return false;
    }
    return true;
  });
}

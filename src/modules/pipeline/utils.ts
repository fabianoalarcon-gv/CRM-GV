import { last90DaysRange } from "@/lib/date";
import type { Proposta, Segmento, Termometro } from "./types";

export interface PropostaFilters {
  dataInicio: string;
  dataFim: string;
  termometro: Termometro | "";
  segmento: Segmento[];
}

export const EMPTY_PROPOSTA_FILTERS: PropostaFilters = {
  dataInicio: "",
  dataFim: "",
  termometro: "",
  segmento: [],
};

// Período padrão ao abrir Leads/Pipeline: últimos 90 dias (mesmo critério do
// Dashboard) em vez do histórico inteiro. Compartilhado pelas duas telas, que
// já reaproveitam o mesmo PropostaFilters/applyPropostaFilters.
export function defaultPropostaFilters(): PropostaFilters {
  return { termometro: "", segmento: [], ...last90DaysRange() };
}

// Campo de data usado pelo filtro de período: a data do negócio, não a de
// cadastro no sistema (created_at). Propostas importadas via planilha em 2026
// mas enviadas em 2025 têm created_at de 2026 — filtrar por ele as mostrava
// como sendo de 2026 e os números não batiam com o Dashboard, que já usa
// data_envio (Propostas) / data_inicio_lead (Leads).
//   Pipeline → data_envio · Leads → data_inicio_lead
export type PropostaDateField = "data_envio" | "data_inicio_lead";

export function applyPropostaFilters(
  propostas: Proposta[],
  filters: PropostaFilters,
  dateField: PropostaDateField,
): Proposta[] {
  return propostas.filter((p) => {
    // Os dois campos são date (YYYY-MM-DD), igual aos inputs do filtro:
    // comparação direta de string, sem fuso.
    const dia = p[dateField]?.slice(0, 10);
    if (filters.dataInicio && (!dia || dia < filters.dataInicio)) return false;
    if (filters.dataFim && (!dia || dia > filters.dataFim)) return false;
    if (filters.termometro && p.termometro !== filters.termometro) return false;
    if (filters.segmento.length > 0 && !p.segmentos.some((s) => filters.segmento.includes(s))) {
      return false;
    }
    return true;
  });
}

// Busca livre do Pipeline/Leads: nome do cliente ou número da proposta/lead.
// Ignora maiúsculas e acentos ("sao" encontra "São"); número por trecho
// ("13" encontra "P013/26").
function normalizeBusca(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function applyPropostaBusca(propostas: Proposta[], busca: string): Proposta[] {
  const query = normalizeBusca(busca);
  if (!query) return propostas;
  return propostas.filter((p) =>
    [p.empresa_nome, p.numero_proposta, p.numero_lead].some(
      (campo) => campo != null && normalizeBusca(campo).includes(query),
    ),
  );
}

"use client";

import { ExportButton } from "@/components/ui/ExportButton";
import { exportToXlsx, XLSX_FORMAT } from "@/lib/export/xlsx";
import { usePipelineData } from "../context";
import { SEGMENTO_LABEL, type Proposta, type Termometro } from "../types";

const TERMOMETRO_LABEL: Record<Termometro, string> = {
  frio: "Frio",
  morno: "Morno",
  quente: "Quente",
};

// Mesmas colunas do ProposalListView.
export function ProposalExportButton({ propostas }: { propostas: Proposta[] }) {
  const { statuses } = usePipelineData();

  return (
    <ExportButton
      disabled={propostas.length === 0}
      onExport={() =>
        exportToXlsx({
          fileName: "pipeline",
          sheetName: "Pipeline",
          columns: [
            { header: "Número", width: 12 },
            { header: "Empresa", width: 36 },
            { header: "Status", width: 16 },
            { header: "Termômetro", width: 14 },
            { header: "Segmento", width: 28 },
            { header: "Resultado", width: 14 },
            { header: "Valor", width: 18, numFmt: XLSX_FORMAT.moeda },
          ],
          rows: propostas.map((p) => [
            p.numero_proposta ?? p.numero_lead,
            p.empresa_nome,
            statuses.find((s) => s.id === p.status_id)?.label ?? null,
            p.termometro ? TERMOMETRO_LABEL[p.termometro] : null,
            p.segmentos.map((s) => SEGMENTO_LABEL[s]).join(", ") || null,
            p.resultado === "aprovado" ? "Aprovado" : p.resultado === "reprovado" ? "Reprovado" : null,
            p.valor,
          ]),
        })
      }
    />
  );
}

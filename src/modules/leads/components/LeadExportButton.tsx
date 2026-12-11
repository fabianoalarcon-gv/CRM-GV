"use client";

import { ExportButton } from "@/components/ui/ExportButton";
import { exportToXlsx, XLSX_FORMAT } from "@/lib/export/xlsx";
import { SEGMENTO_LABEL, type Proposta, type Termometro } from "@/modules/pipeline/types";
import { useLeadsData } from "../context";

const TERMOMETRO_LABEL: Record<Termometro, string> = {
  frio: "Frio",
  morno: "Morno",
  quente: "Quente",
};

// Mesmas colunas do LeadListView.
export function LeadExportButton({ propostas }: { propostas: Proposta[] }) {
  const { statuses } = useLeadsData();

  return (
    <ExportButton
      disabled={propostas.length === 0}
      onExport={() =>
        exportToXlsx({
          fileName: "leads",
          sheetName: "Leads",
          columns: [
            { header: "Número", width: 12 },
            { header: "Empresa", width: 36 },
            { header: "Status", width: 16 },
            { header: "Termômetro", width: 14 },
            { header: "Segmento", width: 28 },
            { header: "Valor estimado", width: 18, numFmt: XLSX_FORMAT.moeda },
          ],
          rows: propostas.map((p) => [
            p.numero_lead,
            p.empresa_nome,
            statuses.find((s) => s.id === p.status_id)?.label ?? null,
            p.termometro ? TERMOMETRO_LABEL[p.termometro] : null,
            p.segmentos.map((s) => SEGMENTO_LABEL[s]).join(", ") || null,
            p.valor,
          ]),
        })
      }
    />
  );
}

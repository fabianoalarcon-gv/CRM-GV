"use client";

import { ExportButton } from "@/components/ui/ExportButton";
import { exportToXlsx, toExcelDate, XLSX_FORMAT } from "@/lib/export/xlsx";
import { ORIGEM_LEAD_LABEL } from "@/modules/empresas/constants";
import type { Captacao } from "../types";

// Mesmas colunas do CaptacaoListView (sem a coluna "Ações").
export function CaptacaoExportButton({ captacoes }: { captacoes: Captacao[] }) {
  return (
    <ExportButton
      disabled={captacoes.length === 0}
      onExport={() =>
        exportToXlsx({
          fileName: "captacao",
          sheetName: "Captação",
          columns: [
            { header: "Empresa", width: 36 },
            { header: "Setor", width: 20 },
            { header: "Cidade", width: 20 },
            { header: "UF", width: 6 },
            { header: "Origem", width: 18 },
            { header: "Contato", width: 10 },
            { header: "Data de Inclusão", width: 16, numFmt: XLSX_FORMAT.data },
          ],
          rows: captacoes.map((c) => [
            c.empresaNome,
            c.setor,
            c.cidade,
            c.uf,
            c.origemLead ? (ORIGEM_LEAD_LABEL[c.origemLead] ?? c.origemLead) : null,
            c.temContato ? "Sim" : "Não",
            toExcelDate(c.createdAt),
          ]),
        })
      }
    />
  );
}

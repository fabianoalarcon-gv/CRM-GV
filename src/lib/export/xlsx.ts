// Exportação de grids (formato lista) para Excel. O exceljs é carregado sob
// demanda (import dinâmico) para não pesar no bundle das páginas — só baixa
// quando o usuário clica em "Exportar".

export type XlsxCell = string | number | Date | null | undefined;

export interface XlsxColumn {
  header: string;
  width?: number;
  /** Formato numérico do Excel, ex.: XLSX_FORMAT.moeda */
  numFmt?: string;
}

export const XLSX_FORMAT = {
  moeda: '"R$" #,##0.00',
  data: "dd/mm/yyyy",
} as const;

export interface ExportToXlsxOptions {
  /** Nome base do arquivo, sem extensão; a data de hoje é anexada. */
  fileName: string;
  sheetName: string;
  columns: XlsxColumn[];
  rows: XlsxCell[][];
}

/**
 * Converte uma data (ISO ou Date) para um Date "puro" em UTC com o dia local,
 * evitando que o Excel mostre o dia anterior por causa do fuso.
 */
export function toExcelDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  // "YYYY-MM-DD" puro já é um dia de calendário: não passa por fuso.
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}

function todayStamp() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export async function exportToXlsx({ fileName, sheetName, columns, rows }: ExportToXlsxOptions) {
  const { default: ExcelJS } = await import("exceljs");

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "LogiHub CRM";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(sheetName, {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  sheet.columns = columns.map((col) => ({
    header: col.header,
    width: col.width ?? Math.max(12, col.header.length + 4),
    style: col.numFmt ? { numFmt: col.numFmt } : undefined,
  }));

  for (const row of rows) {
    sheet.addRow(row.map((cell) => (cell === undefined ? null : cell)));
  }

  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F1B2D" } };
  header.alignment = { vertical: "middle" };
  header.height = 20;

  if (rows.length > 0) {
    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: columns.length },
    };
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}_${todayStamp()}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

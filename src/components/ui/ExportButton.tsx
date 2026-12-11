"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export interface ExportButtonProps {
  onExport: () => Promise<void>;
  disabled?: boolean;
}

export function ExportButton({ onExport, disabled }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  async function handleClick() {
    setIsExporting(true);
    try {
      await onExport();
    } catch (err) {
      console.error("Falha ao exportar planilha", err);
      alert("Não foi possível gerar a planilha. Tente novamente.");
    } finally {
      setIsExporting(false);
    }
  }

  // Só ícone (sem texto) para caber na mesma linha dos filtros do Pipeline/Leads.
  const label = disabled
    ? "Nenhum registro para exportar"
    : isExporting
      ? "Exportando…"
      : "Exportar para Excel (.xlsx)";

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleClick}
      disabled={disabled || isExporting}
      title={label}
      aria-label={label}
      className="w-10 shrink-0 px-0"
    >
      <Icon
        name={isExporting ? "progress_activity" : "download"}
        size={20}
        className={isExporting ? "animate-spin" : undefined}
      />
    </Button>
  );
}

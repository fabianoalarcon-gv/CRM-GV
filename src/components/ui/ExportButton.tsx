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

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleClick}
      disabled={disabled || isExporting}
      title={disabled ? "Nenhum registro para exportar" : "Exportar para Excel (.xlsx)"}
    >
      <Icon name="download" size={18} />
      {isExporting ? "Exportando…" : "Exportar"}
    </Button>
  );
}

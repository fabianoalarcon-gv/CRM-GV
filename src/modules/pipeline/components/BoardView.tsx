"use client";

import { useMemo, useState, type ComponentType, type ReactNode } from "react";
import { HelpTooltip } from "@/components/ui/HelpTooltip";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { applyPropostaBusca } from "../utils";
import { BoardClient } from "./BoardClient";
import type { ColumnItemLabel } from "./Column";
import { ViewToggle, type BoardViewMode } from "./ViewToggle";
import type { KanbanCardProps, ProposalStatus, Proposta } from "../types";

export interface BoardViewProps {
  title: string;
  subtitle: string;
  initialPropostas: Proposta[];
  columnStatuses: ProposalStatus[];
  CardComponent: ComponentType<KanbanCardProps>;
  ListComponent: ComponentType<{ propostas: Proposta[] }>;
  /** Botão de exportação, exibido só no modo lista. */
  ExportComponent?: ComponentType<{ propostas: Proposta[] }>;
  newButton: ReactNode;
  filters?: ReactNode;
  itemLabel?: ColumnItemLabel;
}

export function BoardView({
  title,
  subtitle,
  initialPropostas,
  columnStatuses,
  CardComponent,
  ListComponent,
  ExportComponent,
  newButton,
  filters,
  itemLabel,
}: BoardViewProps) {
  const [viewMode, setViewMode] = useState<BoardViewMode>("kanban");
  const [busca, setBusca] = useState("");

  // Busca por cliente/número, aplicada por cima dos filtros (datas,
  // termômetro, segmento). Memoizado: o Board reseta seu estado local
  // quando a referência de initialPropostas muda.
  const buscadas = useMemo(() => applyPropostaBusca(initialPropostas, busca), [initialPropostas, busca]);

  const columnStatusIds = new Set(columnStatuses.map((s) => s.id));
  const propostas = buscadas.filter((p) => columnStatusIds.has(p.status_id));

  return (
    <>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-brand-accent uppercase">
              Comercial
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-foreground sm:text-3xl">
              {title}
            </h1>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            {filters}
            <div className="flex items-center gap-2">
              {viewMode === "lista" && ExportComponent && <ExportComponent propostas={propostas} />}
              <ViewToggle value={viewMode} onChange={setViewMode} />
              {newButton}
            </div>
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-sm text-brand-graphite-light">
          {subtitle}
          <HelpTooltip text="Registros dos últimos 90 dias carregados na tela. Caso queira trazer todos os registros de uma só vez, basta selecionar o X nos filtros, ou utilizar o filtro de data conforme a necessidade." />
        </p>
        <div className="mt-3 w-80 max-w-full">
          <Input
            type="search"
            aria-label="Buscar por cliente ou número"
            placeholder={`Buscar por cliente ou nº ${itemLabel?.singular === "lead" ? "do lead" : "da proposta"}...`}
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            icon={<Icon name="search" size={18} />}
          />
        </div>
      </div>

      {viewMode === "kanban" ? (
        <BoardClient
          initialPropostas={buscadas}
          columnStatuses={columnStatuses}
          CardComponent={CardComponent}
          itemLabel={itemLabel}
        />
      ) : (
        <ListComponent propostas={propostas} />
      )}
    </>
  );
}

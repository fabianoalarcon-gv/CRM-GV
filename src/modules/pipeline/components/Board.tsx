"use client";

import { useState, useTransition, type ComponentType } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { cn } from "@/lib/cn";
import { Column, type ColumnItemLabel } from "./Column";
import { updateProposalStatus } from "../actions";
import type { KanbanCardProps, ProposalStatus, Proposta } from "../types";

// Metade do gap-4 entre colunas: soltar no vão também conta para a coluna
// mais próxima.
const COLUMN_HORIZONTAL_TOLERANCE = 8;

// A coluna de destino é decidida só pela posição horizontal do ponteiro:
// soltar em qualquer altura dentro da faixa da coluna já move o card, sem
// precisar levá-lo até perto do último card dela (o padrão do dnd-kit exige
// que o card encoste na área ocupada pelos cards, que numa coluna curta
// termina lá em cima). Colunas desabilitadas (Arquivado) nem entram aqui.
const columnByPointerX: CollisionDetection = ({
  droppableContainers,
  droppableRects,
  pointerCoordinates,
  collisionRect,
}) => {
  const x = pointerCoordinates?.x ?? collisionRect.left + collisionRect.width / 2;

  for (const container of droppableContainers) {
    const rect = droppableRects.get(container.id);
    if (!rect) continue;
    if (
      x >= rect.left - COLUMN_HORIZONTAL_TOLERANCE &&
      x <= rect.left + rect.width + COLUMN_HORIZONTAL_TOLERANCE
    ) {
      return [{ id: container.id, data: { droppableContainer: container, value: 0 } }];
    }
  }
  return [];
};

export interface BoardProps {
  initialPropostas: Proposta[];
  columnStatuses: ProposalStatus[];
  CardComponent: ComponentType<KanbanCardProps>;
  itemLabel?: ColumnItemLabel;
}

export function Board({ initialPropostas, columnStatuses, CardComponent, itemLabel }: BoardProps) {
  const [propostas, setPropostas] = useState(initialPropostas);
  const [, startTransition] = useTransition();

  // initialPropostas chega de novo (com dados atualizados) sempre que uma
  // Server Action revalida a rota — sem isso, o board só refletiria edições
  // feitas no modal (Salvar, Excluir, Ações) depois de um reload completo.
  // Ajuste de estado durante a renderização (padrão recomendado pelo React
  // pra "resetar" estado quando uma prop muda), não em useEffect.
  const [prevInitialPropostas, setPrevInitialPropostas] = useState(initialPropostas);
  if (initialPropostas !== prevInitialPropostas) {
    setPrevInitialPropostas(initialPropostas);
    setPropostas(initialPropostas);
  }
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  // Card sendo arrastado: renderizado como cópia flutuante no DragOverlay
  // (fora das colunas, que cortam o que passa da borda) e usado para esticar
  // as colunas durante o arrasto.
  const [activeId, setActiveId] = useState<number | null>(null);
  const activeProposta = activeId != null ? propostas.find((p) => p.id === activeId) : undefined;
  const isDragging = activeId != null;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(Number(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const proposalId = Number(active.id);
    const newStatusId = Number(over.id);
    const proposta = propostas.find((p) => p.id === proposalId);
    if (!proposta || proposta.status_id === newStatusId) return;

    const previousStatusId = proposta.status_id;
    setPropostas((prev) =>
      prev.map((p) => (p.id === proposalId ? { ...p, status_id: newStatusId } : p)),
    );

    startTransition(async () => {
      const result = await updateProposalStatus(proposalId, newStatusId);
      if (result.error) {
        setPropostas((prev) =>
          prev.map((p) => (p.id === proposalId ? { ...p, status_id: previousStatusId } : p)),
        );
      }
    });
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={columnByPointerX}
      onDragStart={handleDragStart}
      onDragCancel={() => setActiveId(null)}
      onDragEnd={handleDragEnd}
    >
      {/* O div externo é quem rola (vertical e horizontal). As colunas ficam
          num div interno com a altura da coluna mais alta: assim, durante o
          arrasto, items-stretch estica as colunas curtas até essa altura (o
          destaque de "soltar aqui" cobre a coluna inteira) sem cortar nada
          nem mexer na rolagem. */}
      <div className="flex-1 overflow-auto pb-4">
        <div
          className={cn(
            "flex min-h-full w-max gap-4",
            isDragging ? "items-stretch" : "items-start",
          )}
        >
          {columnStatuses.map((status) => (
            <Column
              key={status.id}
              status={status}
              propostas={propostas.filter((p) => p.status_id === status.id)}
              CardComponent={CardComponent}
              itemLabel={itemLabel}
            />
          ))}
        </div>
      </div>

      <DragOverlay dropAnimation={null}>
        {activeProposta && <CardComponent proposta={activeProposta} isOverlay />}
      </DragOverlay>
    </DndContext>
  );
}

"use client";

import { useState, useTransition, type ComponentType } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
} from "@dnd-kit/core";
import { cn } from "@/lib/cn";
import { Column, type ColumnItemLabel } from "./Column";
import { updateProposalStatus } from "../actions";
import type { ProposalStatus, Proposta } from "../types";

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
  CardComponent: ComponentType<{ proposta: Proposta }>;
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

  // Durante o arrasto as colunas esticam até a altura da mais alta, para o
  // destaque de "soltar aqui" aparecer em toda a coluna, inclusive abaixo
  // dos cards de uma coluna curta.
  const [isDragging, setIsDragging] = useState(false);

  function handleDragEnd(event: DragEndEvent) {
    setIsDragging(false);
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
      onDragStart={() => setIsDragging(true)}
      onDragCancel={() => setIsDragging(false)}
      onDragEnd={handleDragEnd}
    >
      <div
        className={cn(
          "flex flex-1 gap-4 overflow-x-auto pb-4",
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
    </DndContext>
  );
}

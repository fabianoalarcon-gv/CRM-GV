"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";
import { deleteIniciativa } from "../actions";
import {
  CATEGORIA_INICIATIVA_LABEL,
  type CategoriaIniciativa,
  type Iniciativa,
} from "../types";

const CATEGORIA_BADGE: Record<CategoriaIniciativa, "success" | "info" | "warning"> = {
  destaques: "success",
  concentracoes: "info",
  pontos_atencao: "warning",
};

// data_iniciativa é date puro (YYYY-MM-DD): formata sem passar por fuso.
function formatData(value: string): string {
  const [y, m, d] = value.split("-");
  return `${d}/${m}/${y}`;
}

export interface IniciativasTableProps {
  iniciativas: Iniciativa[];
  onEdit: (iniciativa: Iniciativa) => void;
}

export function IniciativasTable({ iniciativas, onEdit }: IniciativasTableProps) {
  const [deleting, setDeleting] = useState<Iniciativa | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    setError(null);
    const result = await deleteIniciativa(deleting.id);
    setIsDeleting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setDeleting(null);
  }

  function closeDeleting() {
    setDeleting(null);
    setError(null);
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-28">Data</TableHead>
            <TableHead className="w-40">Categoria</TableHead>
            <TableHead className="w-56">Título</TableHead>
            <TableHead>Descrição</TableHead>
            <TableHead className="w-48">Status</TableHead>
            <TableHead>Impacto Esperado</TableHead>
            <TableHead className="w-24 text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {iniciativas.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-brand-graphite-light">
                Nenhuma iniciativa encontrada.
              </TableCell>
            </TableRow>
          )}
          {iniciativas.map((i) => (
            <TableRow key={i.id}>
              <TableCell className="align-top font-mono text-xs whitespace-nowrap">
                {formatData(i.dataIniciativa)}
              </TableCell>
              <TableCell className="align-top">
                <Badge variant={CATEGORIA_BADGE[i.categoria]} className="whitespace-nowrap">
                  {CATEGORIA_INICIATIVA_LABEL[i.categoria]}
                </Badge>
              </TableCell>
              <TableCell className="align-top font-medium text-foreground">{i.titulo}</TableCell>
              <TableCell className="align-top whitespace-pre-line">{i.iniciativa}</TableCell>
              <TableCell className="align-top text-brand-graphite-light">{i.status ?? "—"}</TableCell>
              <TableCell className="align-top whitespace-pre-line text-brand-graphite-light">
                {i.impactoEsperado ?? "—"}
              </TableCell>
              <TableCell className="align-top">
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    title="Editar"
                    aria-label="Editar"
                    onClick={() => onEdit(i)}
                    className="rounded p-1.5 text-brand-graphite-light hover:bg-black/[.04] hover:text-brand-accent"
                  >
                    <Icon name="edit" size={18} />
                  </button>
                  <button
                    type="button"
                    title="Excluir"
                    aria-label="Excluir"
                    onClick={() => {
                      setError(null);
                      setDeleting(i);
                    }}
                    className="rounded p-1.5 text-brand-graphite-light hover:bg-temp-quente/10 hover:text-temp-quente"
                  >
                    <Icon name="delete" size={18} />
                  </button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Modal isOpen={deleting !== null} onClose={closeDeleting} title="Excluir iniciativa" className="max-w-sm">
        {deleting && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-foreground">
              Excluir a iniciativa de {formatData(deleting.dataIniciativa)}?
              <span className="mt-1 block text-brand-graphite-light">
                &ldquo;{deleting.titulo}&rdquo;
              </span>
            </p>
            {error && <p className="text-sm text-temp-quente">{error}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={closeDeleting}>
                Cancelar
              </Button>
              <Button type="button" variant="danger" disabled={isDeleting} onClick={handleDelete}>
                {isDeleting ? "Excluindo…" : "Excluir"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

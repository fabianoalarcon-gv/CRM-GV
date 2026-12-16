"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { Iniciativa } from "../types";
import { applyIniciativaFilters, defaultIniciativaFilters } from "../utils";
import { IniciativaFormModal } from "./IniciativaFormModal";
import { IniciativasFiltersBar } from "./IniciativasFiltersBar";
import { IniciativasTable } from "./IniciativasTable";

export function IniciativasSection({ iniciativas }: { iniciativas: Iniciativa[] }) {
  const [filters, setFilters] = useState(defaultIniciativaFilters);
  const filtered = useMemo(
    () => applyIniciativaFilters(iniciativas, filters),
    [iniciativas, filters],
  );

  // undefined = modal fechado · null = nova · Iniciativa = edição
  const [editing, setEditing] = useState<Iniciativa | null | undefined>(undefined);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <IniciativasFiltersBar value={filters} onChange={setFilters} />
        <Button type="button" onClick={() => setEditing(null)} className="gap-1.5">
          <Icon name="add" size={18} />
          Nova Iniciativa
        </Button>
      </div>

      <IniciativasTable iniciativas={filtered} onEdit={setEditing} />

      <IniciativaFormModal
        isOpen={editing !== undefined}
        onClose={() => setEditing(undefined)}
        iniciativa={editing ?? null}
      />
    </div>
  );
}

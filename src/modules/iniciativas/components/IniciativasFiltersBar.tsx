"use client";

import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { CATEGORIA_INICIATIVA_OPTIONS } from "../types";
import { EMPTY_INICIATIVA_FILTERS, type IniciativaFilters } from "../utils";

const CATEGORIA_FILTER_OPTIONS = [{ value: "", label: "Todas" }, ...CATEGORIA_INICIATIVA_OPTIONS];

export interface IniciativasFiltersBarProps {
  value: IniciativaFilters;
  onChange: (value: IniciativaFilters) => void;
}

export function IniciativasFiltersBar({ value, onChange }: IniciativasFiltersBarProps) {
  const hasActiveFilters = value.busca || value.dataInicio || value.dataFim || value.categoria;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-64">
        <Input
          label="Busca"
          type="search"
          placeholder="Título, descrição, status ou impacto..."
          value={value.busca}
          onChange={(e) => onChange({ ...value, busca: e.target.value })}
          icon={<Icon name="search" size={18} />}
        />
      </div>
      <Input
        label="Data Inicial"
        type="date"
        value={value.dataInicio}
        onChange={(e) => onChange({ ...value, dataInicio: e.target.value })}
        className="w-36"
      />
      <Input
        label="Data Final"
        type="date"
        value={value.dataFim}
        onChange={(e) => onChange({ ...value, dataFim: e.target.value })}
        className="w-36"
      />
      <Select
        label="Categoria"
        value={value.categoria}
        onChange={(e) =>
          onChange({ ...value, categoria: e.target.value as IniciativaFilters["categoria"] })
        }
        options={CATEGORIA_FILTER_OPTIONS}
        className="w-44"
      />
      {hasActiveFilters && (
        <button
          type="button"
          onClick={() => onChange(EMPTY_INICIATIVA_FILTERS)}
          title="Limpar filtros"
          aria-label="Limpar filtros"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-brand-graphite-light hover:text-brand-accent"
        >
          <Icon name="close" size={20} />
        </button>
      )}
    </div>
  );
}

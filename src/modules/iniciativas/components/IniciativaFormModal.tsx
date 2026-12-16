"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { formatDateInput } from "@/lib/date";
import { createIniciativa, updateIniciativa } from "../actions";
import {
  CATEGORIA_INICIATIVA_OPTIONS,
  INICIATIVA_LIMITES,
  type Iniciativa,
  type IniciativaInput,
} from "../types";

function toInput(iniciativa: Iniciativa | null): IniciativaInput {
  if (!iniciativa) {
    return {
      // Data de hoje (fuso local), editável.
      dataIniciativa: formatDateInput(new Date()),
      categoria: "",
      titulo: "",
      iniciativa: "",
      status: "",
      impactoEsperado: "",
    };
  }
  return {
    dataIniciativa: iniciativa.dataIniciativa,
    categoria: iniciativa.categoria,
    titulo: iniciativa.titulo,
    iniciativa: iniciativa.iniciativa,
    status: iniciativa.status ?? "",
    impactoEsperado: iniciativa.impactoEsperado ?? "",
  };
}

function CharCount({ value, max }: { value: string; max: number }) {
  return (
    <span className="self-end text-xs text-brand-graphite-light">
      {value.length}/{max}
    </span>
  );
}

export interface IniciativaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** null = nova iniciativa; senão, edição. */
  iniciativa: Iniciativa | null;
}

export function IniciativaFormModal({ isOpen, onClose, iniciativa }: IniciativaFormModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={iniciativa ? "Editar iniciativa" : "Nova iniciativa"}
      className="max-w-xl"
    >
      {/* key: remonta o formulário ao trocar de iniciativa, zerando o estado. */}
      <IniciativaForm key={iniciativa?.id ?? "nova"} iniciativa={iniciativa} onDone={onClose} />
    </Modal>
  );
}

function IniciativaForm({
  iniciativa,
  onDone,
}: {
  iniciativa: Iniciativa | null;
  onDone: () => void;
}) {
  const [values, setValues] = useState<IniciativaInput>(() => toInput(iniciativa));
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function update<K extends keyof IniciativaInput>(key: K, value: IniciativaInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values.categoria) {
      setError("Selecione a categoria.");
      return;
    }
    if (!values.titulo.trim()) {
      setError("Informe o título da iniciativa.");
      return;
    }
    if (!values.iniciativa.trim()) {
      setError("Descreva a iniciativa.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    const result = iniciativa
      ? await updateIniciativa(iniciativa.id, values)
      : await createIniciativa(values);
    setIsSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Data Iniciativa"
          type="date"
          required
          value={values.dataIniciativa}
          onChange={(e) => update("dataIniciativa", e.target.value)}
        />
        <Select
          label="Categoria"
          required
          placeholder="Selecione a categoria"
          value={values.categoria}
          onChange={(e) => update("categoria", e.target.value as IniciativaInput["categoria"])}
          options={CATEGORIA_INICIATIVA_OPTIONS}
        />
      </div>

      <div className="flex flex-col gap-1">
        <Input
          label="Título da Iniciativa"
          required
          maxLength={INICIATIVA_LIMITES.titulo}
          value={values.titulo}
          onChange={(e) => update("titulo", e.target.value)}
        />
        <CharCount value={values.titulo} max={INICIATIVA_LIMITES.titulo} />
      </div>

      <div className="flex flex-col gap-1">
        <Textarea
          label="Descrição da Iniciativa"
          required
          rows={2}
          maxLength={INICIATIVA_LIMITES.iniciativa}
          value={values.iniciativa}
          onChange={(e) => update("iniciativa", e.target.value)}
        />
        <CharCount value={values.iniciativa} max={INICIATIVA_LIMITES.iniciativa} />
      </div>

      <div className="flex flex-col gap-1">
        <Input
          label="Status"
          maxLength={INICIATIVA_LIMITES.status}
          value={values.status}
          onChange={(e) => update("status", e.target.value)}
        />
        <CharCount value={values.status} max={INICIATIVA_LIMITES.status} />
      </div>

      <div className="flex flex-col gap-1">
        <Textarea
          label="Impacto Esperado"
          rows={2}
          maxLength={INICIATIVA_LIMITES.impactoEsperado}
          value={values.impactoEsperado}
          onChange={(e) => update("impactoEsperado", e.target.value)}
        />
        <CharCount value={values.impactoEsperado} max={INICIATIVA_LIMITES.impactoEsperado} />
      </div>

      {error && <p className="text-sm text-temp-quente">{error}</p>}

      {/* Rodapé fixo: Cancelar/Cadastrar sempre visíveis, mesmo quando o
          conteúdo do modal precisa rolar em telas mais baixas. */}
      <div className="sticky -bottom-6 -mx-6 -mb-6 mt-1 flex justify-end gap-2 border-t border-border bg-surface px-6 py-4">
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando…" : iniciativa ? "Salvar alterações" : "Cadastrar"}
        </Button>
      </div>
    </form>
  );
}

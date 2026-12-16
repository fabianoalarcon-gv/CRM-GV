"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIA_INICIATIVA_LABEL, INICIATIVA_LIMITES, type IniciativaInput } from "./types";

type Result = { error: string | null };

// Validação no servidor espelhando os CHECKs da tabela, com mensagens em
// português em vez do erro cru do Postgres. A restrição a Admin é garantida
// pela RLS da tabela.
type IniciativaRow = {
  data_iniciativa: string;
  categoria: string;
  titulo: string;
  iniciativa: string;
  status: string | null;
  impacto_esperado: string | null;
};

function toRow(input: IniciativaInput): { error: string } | { row: IniciativaRow } {
  const titulo = input.titulo.trim();
  const iniciativa = input.iniciativa.trim();
  const status = input.status.trim();
  const impactoEsperado = input.impactoEsperado.trim();

  if (!input.dataIniciativa) return { error: "Informe a data da iniciativa." };
  if (!input.categoria || !(input.categoria in CATEGORIA_INICIATIVA_LABEL)) {
    return { error: "Selecione a categoria." };
  }
  if (!titulo) return { error: "Informe o título da iniciativa." };
  if (titulo.length > INICIATIVA_LIMITES.titulo) {
    return { error: `Título: máximo de ${INICIATIVA_LIMITES.titulo} caracteres.` };
  }
  if (!iniciativa) return { error: "Descreva a iniciativa." };
  if (iniciativa.length > INICIATIVA_LIMITES.iniciativa) {
    return { error: `Descrição: máximo de ${INICIATIVA_LIMITES.iniciativa} caracteres.` };
  }
  if (status.length > INICIATIVA_LIMITES.status) {
    return { error: `Status: máximo de ${INICIATIVA_LIMITES.status} caracteres.` };
  }
  if (impactoEsperado.length > INICIATIVA_LIMITES.impactoEsperado) {
    return {
      error: `Impacto esperado: máximo de ${INICIATIVA_LIMITES.impactoEsperado} caracteres.`,
    };
  }

  return {
    row: {
      data_iniciativa: input.dataIniciativa,
      categoria: input.categoria,
      titulo,
      iniciativa,
      status: status || null,
      impacto_esperado: impactoEsperado || null,
    },
  };
}

export async function createIniciativa(input: IniciativaInput): Promise<Result> {
  const parsed = toRow(input);
  if ("error" in parsed) return { error: parsed.error };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase
    .from("iniciativas")
    .insert({ ...parsed.row, created_by: user?.id ?? null });

  if (error) return { error: error.message };

  revalidatePath("/iniciativas");
  return { error: null };
}

export async function updateIniciativa(id: number, input: IniciativaInput): Promise<Result> {
  const parsed = toRow(input);
  if ("error" in parsed) return { error: parsed.error };

  const supabase = await createClient();
  const { error } = await supabase.from("iniciativas").update(parsed.row).eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/iniciativas");
  return { error: null };
}

export async function deleteIniciativa(id: number): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("iniciativas").delete().eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/iniciativas");
  return { error: null };
}

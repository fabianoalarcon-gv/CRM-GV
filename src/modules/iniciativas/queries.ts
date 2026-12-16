import { createClient } from "@/lib/supabase/server";
import type { CategoriaIniciativa, Iniciativa } from "./types";

export async function getIniciativas(): Promise<Iniciativa[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("iniciativas")
    .select("id, data_iniciativa, categoria, titulo, iniciativa, status, impacto_esperado")
    .order("data_iniciativa", { ascending: false })
    .order("id", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((i) => ({
    id: i.id,
    dataIniciativa: i.data_iniciativa,
    categoria: i.categoria as CategoriaIniciativa,
    titulo: i.titulo,
    iniciativa: i.iniciativa,
    status: i.status,
    impactoEsperado: i.impacto_esperado,
  }));
}

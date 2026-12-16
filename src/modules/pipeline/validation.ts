// Motivo só é exigido quando o resultado é Reprovado — Aprovado (ou ainda
// sem decisão) não precisa dele. Quando o motivo escolhido é "Outro", o
// detalhe também é obrigatório.
export function isValidMotivoReprovacao(
  resultado: "aprovado" | "reprovado" | null,
  motivo: string,
  detalhe: string,
): boolean {
  if (resultado !== "reprovado") return true;
  if (!motivo) return false;
  if (motivo === "outro") return detalhe.trim().length > 0;
  return true;
}

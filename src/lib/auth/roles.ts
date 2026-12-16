import type { Role } from "./types";

// Fonte única dos perfis de usuário: nomes exibidos, perfis que o Admin
// pode atribuir e quem tem cada permissão. As mesmas regras são garantidas no
// banco (CHECK de profiles.role e funções private.* usadas pela RLS) — ao
// mudar algo aqui, conferir a migration correspondente.

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  gerencia: "Gerência",
  comercial: "Comercial",
  operacoes: "Operações",
  financeiro: "Financeiro",
};

// Perfis em uso, na ordem exibida nos formulários de Usuários. Operações e
// Financeiro existem no banco mas ainda estão reservados para fases futuras.
export const ASSIGNABLE_ROLES: Role[] = ["comercial", "gerencia", "admin"];

export const ASSIGNABLE_ROLE_OPTIONS = ASSIGNABLE_ROLES.map((value) => ({
  value,
  label: ROLE_LABEL[value],
}));

// Excluir cards (Leads e Pipeline) e Arquivar/Reativar Leads. Espelha
// private.can_delete_proposta() no banco.
export function canManageCards(role: Role | null | undefined): boolean {
  return role === "admin" || role === "gerencia" || role === "comercial";
}

// Menu Iniciativas. Espelha private.can_access_iniciativas() no banco.
export function canAccessIniciativas(role: Role | null | undefined): boolean {
  return role === "admin" || role === "gerencia";
}

export type Role = "admin" | "gerencia" | "comercial" | "operacoes" | "financeiro";

export interface CurrentUser {
  id: string;
  fullName: string;
  role: Role;
}

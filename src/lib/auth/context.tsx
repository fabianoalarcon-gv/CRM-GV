"use client";

import { createContext, useContext, type ReactNode } from "react";
import { canManageCards } from "./roles";
import type { CurrentUser } from "./types";

const CurrentUserContext = createContext<CurrentUser | null>(null);

export function CurrentUserProvider({
  value,
  children,
}: {
  value: CurrentUser | null;
  children: ReactNode;
}) {
  return <CurrentUserContext.Provider value={value}>{children}</CurrentUserContext.Provider>;
}

export function useCurrentUser(): CurrentUser | null {
  return useContext(CurrentUserContext);
}

export function useIsAdmin(): boolean {
  return useCurrentUser()?.role === "admin";
}

// Excluir cards (Leads e Pipeline) e Arquivar/Reativar Leads: Admin, Gerência
// e Comercial (regra em roles.ts). A exclusão também é garantida pela RLS
// `propostas_delete` (private.can_delete_proposta()).
export function useCanManageCards(): boolean {
  return canManageCards(useCurrentUser()?.role);
}

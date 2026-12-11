-- Exclusão de propostas/leads (cards do Pipeline e de Leads) passa a ser
-- permitida para Admin e Comercial. Antes era só Admin (ver
-- 20260807010758_rls_policies.sql). Operações e Financeiro seguem sem permissão.

create or replace function private.can_delete_proposta()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('admin', 'comercial')
  );
$$;

revoke execute on function private.can_delete_proposta() from public, anon;
grant execute on function private.can_delete_proposta() to authenticated;

drop policy if exists propostas_delete on public.propostas;
create policy propostas_delete on public.propostas
  for delete to authenticated using ((select private.can_delete_proposta()));

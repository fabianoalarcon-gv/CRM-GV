-- Novo perfil de usuário "gerencia" (Gerência): mesmo acesso do Comercial
-- + menu Iniciativas (este último na migration 20261216100000_iniciativas.sql).
-- Regras espelhadas no app em src/lib/auth/roles.ts.

-- 1) Aceita o novo valor em profiles.role. O CHECK foi criado inline em
--    20260807010654_profiles.sql (nome gerado pelo Postgres); remove qualquer
--    CHECK de profiles que trate de "role" antes de recriar com nome fixo.
do $$
declare
  v_constraint text;
begin
  for v_constraint in
    select c.conname
    from pg_constraint c
    where c.conrelid = 'public.profiles'::regclass
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%role%'
  loop
    execute format('alter table public.profiles drop constraint %I', v_constraint);
  end loop;
end;
$$;

alter table public.profiles add constraint profiles_role_check
  check (role in ('admin', 'gerencia', 'comercial', 'operacoes', 'financeiro'));

comment on column public.profiles.role is
  'admin, gerencia e comercial em uso; operacoes e financeiro reservados para fases futuras.';

-- 2) Excluir cards (Leads/Pipeline): Admin, Gerência e Comercial.
--    (antes: admin e comercial — 20261211100000_propostas_delete_comercial.sql)
create or replace function private.can_delete_proposta()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('admin', 'gerencia', 'comercial')
  );
$$;

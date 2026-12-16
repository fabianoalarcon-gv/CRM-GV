-- Menu Iniciativas: registro mensal de iniciativas (destaques, concentrações
-- e pontos de atenção). Acesso: Admin e Gerência — na tela (sidebar e
-- redirect da página, src/lib/auth/roles.ts) e aqui no banco (RLS).
-- Depende de 20261216090000_perfil_gerencia.sql (perfil "gerencia").

create table public.iniciativas (
  id bigint generated always as identity primary key,
  data_iniciativa date not null default current_date,
  categoria text not null
    check (categoria in ('destaques', 'concentracoes', 'pontos_atencao')),
  iniciativa text not null
    check (char_length(btrim(iniciativa)) between 1 and 250),
  status text
    check (status is null or char_length(status) <= 100),
  impacto_esperado text
    check (impacto_esperado is null or char_length(impacto_esperado) <= 250),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index iniciativas_data_iniciativa_idx on public.iniciativas (data_iniciativa desc);
create index iniciativas_created_by_idx on public.iniciativas (created_by);

create trigger iniciativas_set_updated_at
  before update on public.iniciativas
  for each row execute function public.set_updated_at();

create or replace function private.can_access_iniciativas()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('admin', 'gerencia')
  );
$$;

revoke execute on function private.can_access_iniciativas() from public, anon;
grant execute on function private.can_access_iniciativas() to authenticated;

alter table public.iniciativas enable row level security;

create policy iniciativas_select on public.iniciativas
  for select to authenticated using ((select private.can_access_iniciativas()));
create policy iniciativas_insert on public.iniciativas
  for insert to authenticated with check ((select private.can_access_iniciativas()));
create policy iniciativas_update on public.iniciativas
  for update to authenticated
  using ((select private.can_access_iniciativas()))
  with check ((select private.can_access_iniciativas()));
create policy iniciativas_delete on public.iniciativas
  for delete to authenticated using ((select private.can_access_iniciativas()));

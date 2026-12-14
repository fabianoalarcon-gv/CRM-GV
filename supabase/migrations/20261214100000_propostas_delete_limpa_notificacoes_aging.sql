-- BUG-014: excluir uma proposta falhava com
--   duplicate key value violates unique constraint "notificacoes_aging_unicidade_idx"
-- quando outra proposta da mesma empresa já tinha sido excluída.
--
-- Causa: notificacoes.proposta_id é "on delete set null". As notificações de
-- aging (evento_dia preenchido: proposta_sem_movimentacao, proposta_sem_acao,
-- lead_sem_movimentacao, lead_sem_acao) da proposta excluída ficam com
-- proposta_id NULL — e o índice único usa coalesce(proposta_id, -1). Duas
-- propostas da mesma empresa com aging do mesmo tipo no mesmo dia viram
-- (tipo, -1, empresa, dia) duas vezes → a segunda exclusão é barrada.
--
-- O índice não pode ganhar um predicado diferente: os inserts da varredura
-- diária usam "on conflict (...) where evento_dia is not null", que depende
-- dele exatamente assim. Correção: antes de excluir a proposta, apaga as
-- notificações de aging dela (sem a proposta, "X dias sem movimentação" não
-- faz mais sentido). Notificações reativas (evento_dia NULL: nova proposta,
-- movimentação, aprovada...) seguem como antes, com proposta_id → NULL.

create or replace function private.limpar_notificacoes_aging_proposta()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.notificacoes
  where proposta_id = old.id
    and evento_dia is not null;
  return old;
end;
$$;

revoke execute on function private.limpar_notificacoes_aging_proposta() from public, anon, authenticated;

drop trigger if exists propostas_limpar_notificacoes_aging on public.propostas;
create trigger propostas_limpar_notificacoes_aging
  before delete on public.propostas
  for each row execute function private.limpar_notificacoes_aging_proposta();

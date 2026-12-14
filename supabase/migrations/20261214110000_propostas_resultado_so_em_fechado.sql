-- BUG-015: proposta que saía de "Fechado" (arrastando o card ou trocando o
-- status no modal) mantinha resultado/motivo de reprovação gravados. O card
-- só mostra o resultado na coluna Fechado, mas o Dashboard conta por
-- resultado — uma proposta de volta em Negociação seguia contando como
-- aprovada/reprovada (KPIs, taxas de conversão, previsão, ranking).
--
-- Regra: resultado só existe em "Fechado". Fora dele, resultado e motivo
-- ficam NULL. Garantido no banco para valer em qualquer caminho (arrasto,
-- modal, "Reverter para Qualificação", importações).
--
-- Limpar o resultado não gera notificação: o trigger de notificação só
-- dispara quando o resultado novo é aprovado/reprovado (não NULL).

create or replace function private.limpar_resultado_fora_de_fechado()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.resultado is not null or new.motivo_reprovacao is not null
     or new.motivo_reprovacao_detalhe is not null then
    if not exists (
      select 1 from public.proposal_statuses
      where id = new.status_id and key = 'fechado'
    ) then
      new.resultado := null;
      new.motivo_reprovacao := null;
      new.motivo_reprovacao_detalhe := null;
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function private.limpar_resultado_fora_de_fechado() from public, anon, authenticated;

drop trigger if exists propostas_limpar_resultado_fora_de_fechado on public.propostas;
create trigger propostas_limpar_resultado_fora_de_fechado
  before insert or update on public.propostas
  for each row execute function private.limpar_resultado_fora_de_fechado();

-- Corrige os registros que já ficaram inconsistentes (ex.: 080/26 Tarkett).
update public.propostas p
set resultado = null,
    motivo_reprovacao = null,
    motivo_reprovacao_detalhe = null
from public.proposal_statuses s
where s.id = p.status_id
  and s.key <> 'fechado'
  and (p.resultado is not null
       or p.motivo_reprovacao is not null
       or p.motivo_reprovacao_detalhe is not null);

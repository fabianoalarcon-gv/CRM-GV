-- Iniciativas: novo campo "Título da Iniciativa" (até 60 caracteres).
-- O campo "iniciativa" passa a ser exibido como "Descrição da Iniciativa"
-- (só muda o rótulo na tela; a coluna continua a mesma).

alter table public.iniciativas add column if not exists titulo text;

-- Registros já existentes recebem como título o início da descrição.
update public.iniciativas
   set titulo = left(btrim(iniciativa), 60)
 where titulo is null;

alter table public.iniciativas
  alter column titulo set not null,
  add constraint iniciativas_titulo_check
    check (char_length(btrim(titulo)) between 1 and 60);

comment on column public.iniciativas.titulo is 'Título da iniciativa (até 60 caracteres).';
comment on column public.iniciativas.iniciativa is 'Descrição da iniciativa (até 250 caracteres).';

-- Foto do produto nas avaliações (specs/design.md, seção 23).
-- Como rodar: painel do Supabase → SQL Editor → New query → colar tudo → Run.
-- Pode rodar de novo sem perder nada. Precisa do 005_avaliacoes.sql antes.
--
-- A foto fica num balde privado: só o servidor do site lê e grava. O site só
-- mostra a foto de avaliação visível, então desmarcar "visivel" tira o texto e
-- a foto do ar.

alter table public.avaliacoes add column if not exists foto text
  check (foto is null or foto ~ '^[0-9a-f-]{36}\.jpg$');
comment on column public.avaliacoes.foto is 'Nome do arquivo da foto no balde "avaliacoes". Vazio: sem foto.';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avaliacoes', 'avaliacoes', false, 716800, array['image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

notify pgrst, 'reload schema';

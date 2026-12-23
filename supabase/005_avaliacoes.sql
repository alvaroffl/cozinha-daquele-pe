-- Avaliações da loja (specs/site.md, seção 6, rodapé).
-- Como rodar: painel do Supabase → SQL Editor → New query → colar tudo → Run.
-- Pode rodar de novo sem perder nada.
--
-- Aparecem no site assim que enviadas (decisão de Lisboa em 2026-12-01). Para
-- esconder uma avaliação: Table Editor → avaliacoes → desmarque "visivel".
-- O telefone nunca vai para o site: serve só para a Rosangela conferir quem avaliou.

create table if not exists public.avaliacoes (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null check (char_length(nome) between 2 and 60),
  telefone    text not null check (telefone ~ '^[0-9]{10,11}$'),
  estrelas    int  not null check (estrelas between 1 and 5),
  frases      text[] not null default '{}' check (cardinality(frases) <= 6),
  comentario  text check (comentario is null or char_length(comentario) <= 400),
  visivel     boolean not null default true,
  criada_em   timestamptz not null default now()
);
comment on table  public.avaliacoes is 'Avaliações do site. Desmarque "visivel" para tirar uma do ar.';
comment on column public.avaliacoes.telefone is 'Só para a Rosangela. Nunca aparece no site.';

create index if not exists avaliacoes_visiveis_idx on public.avaliacoes (criada_em desc) where visivel;

-- Só o servidor do site (chave secreta) lê e grava. Quem tem a chave pública não vê nada.
alter table public.avaliacoes enable row level security;
revoke all on public.avaliacoes from public, anon, authenticated;
grant select, insert, update, delete on public.avaliacoes to service_role;

notify pgrst, 'reload schema';

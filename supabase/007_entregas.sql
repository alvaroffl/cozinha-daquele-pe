-- Despacho e entrega sem o painel do banco (specs/loja.md, seção 5).
-- Como rodar: painel do Supabase → SQL Editor → New query → colar tudo → Run.
-- Rode depois dos anteriores e ANTES de publicar o site que usa estas colunas.
-- Pode rodar de novo sem perder nada.

alter table public.pedidos add column if not exists enviado_em                timestamptz;
alter table public.pedidos add column if not exists entregue_em               timestamptz;
alter table public.pedidos add column if not exists rastreio_consultado_em    timestamptz;
alter table public.pedidos add column if not exists email_cliente_entrega_em  timestamptz;
alter table public.pedidos add column if not exists email_vendedora_chegou_em timestamptz;

-- Pedidos que já estavam enviados passam a contar o prazo a partir da última mudança.
update public.pedidos set enviado_em = atualizado_em where situacao = 'enviado' and enviado_em is null;

-- A cada 4 horas o banco pede ao site para conferir os rastreios e reenviar o
-- que tenha falhado.
create extension if not exists pg_net;
create extension if not exists pg_cron;

select cron.schedule(
  'conferir-entregas',
  '17 */4 * * *',
  $$
  select net.http_post(
    url := 'https://daquelepe.com/api/avisos/rastreio',
    body := '{}'::jsonb,
    headers := '{"Content-Type": "application/json"}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);

notify pgrst, 'reload schema';

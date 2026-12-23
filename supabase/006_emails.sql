-- E-mails do pedido (specs/loja.md, seção 5).
-- Como rodar: painel do Supabase → SQL Editor → New query → colar tudo → Run.
-- Rode depois dos anteriores. Pode rodar de novo sem perder nada.

-- Quando cada e-mail saiu. Vazio = ainda não saiu. Para reenviar um, apague o valor.
alter table public.pedidos add column if not exists email_vendedora_pago_em timestamptz;
alter table public.pedidos add column if not exists email_cliente_pago_em  timestamptz;
alter table public.pedidos add column if not exists email_cliente_envio_em timestamptz;

-- Quando a Rosangela muda "situacao" para "enviado" (ou preenche o rastreio de um
-- pedido já enviado), o banco avisa o site, que manda o e-mail à cliente.
create extension if not exists pg_net;

create or replace function public.avisar_envio_ao_site() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_post(
    url := 'https://daquelepe.com/api/avisos/envio',
    body := jsonb_build_object('codigo', new.codigo),
    headers := '{"Content-Type": "application/json"}'::jsonb,
    timeout_milliseconds := 15000
  );
  return new;
exception when others then
  -- Uma falha no aviso não pode impedir a Rosangela de salvar o pedido.
  return new;
end $$;

revoke execute on function public.avisar_envio_ao_site() from public, anon, authenticated;

drop trigger if exists pedidos_aviso_de_envio on public.pedidos;
create trigger pedidos_aviso_de_envio
  after update of situacao, rastreio on public.pedidos
  for each row
  when (new.situacao = 'enviado'
        and (old.situacao is distinct from new.situacao or old.rastreio is distinct from new.rastreio))
  execute function public.avisar_envio_ao_site();

notify pgrst, 'reload schema';

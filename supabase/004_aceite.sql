-- Registra quando a cliente aceitou as políticas de trocas e de privacidade
-- (specs/loja.md, seção 3). Rodar uma vez no SQL Editor do painel do Supabase.
-- Sem esta coluna, o pedido continua funcionando; só o registro não é guardado.
alter table public.pedidos add column if not exists aceite_politicas_em timestamptz;
comment on column public.pedidos.aceite_politicas_em is 'Quando a cliente aceitou as políticas, ao fechar o pedido.';

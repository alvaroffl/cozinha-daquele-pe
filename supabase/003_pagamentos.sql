-- Correção do registro de pagamentos (specs/loja.md, seção 5).
-- Como rodar: painel do Supabase → SQL Editor → New query → colar tudo → Run.
-- Rode depois do 001 e do 002. Pode rodar de novo sem perder nada.
-- Se um dia rodar o 001 outra vez, rode este em seguida.
--
-- O que corrige:
-- 1. Estorno de um pagamento diferente do que pagou o pedido (ex.: a cliente
--    pagou duas vezes e um foi devolvido) não cancela mais o pedido.
-- 2. Um segundo pagamento aprovado, ou um pagamento aprovado de pedido
--    cancelado, deixa um aviso no pedido para a Rosangela devolver.
--
-- Devolve: repetido | sem_pedido | valor_diferente | pago | pago_em_dobro |
--          pago_cancelado | cancelado | devolucao_extra | sem_efeito
create or replace function public.registrar_pagamento(
  p_codigo text, p_mp_pagamento_id text, p_status text, p_valor_centavos int
) returns text
language plpgsql set search_path = '' as $$
declare
  v_pedido    public.pedidos;
  v_evento    uuid;
  v_resultado text;
  v_falta     text;
  v_aviso     text;
begin
  insert into public.eventos_pagamento (mp_pagamento_id, status_mp)
  values (p_mp_pagamento_id, p_status)
  on conflict (mp_pagamento_id, status_mp) do nothing
  returning id into v_evento;
  if v_evento is null then return 'repetido'; end if;

  select * into v_pedido from public.pedidos where codigo = p_codigo for update;
  if not found then
    v_resultado := 'sem_pedido';

  elsif p_status = 'approved' then
    if v_pedido.situacao = 'cancelado' then
      v_aviso := format('Pagamento %s aprovado num pedido cancelado. Conferir e devolver no Mercado Pago.',
                        p_mp_pagamento_id);
      v_resultado := 'pago_cancelado';
    elsif v_pedido.situacao <> 'aguardando_pagamento' then
      if v_pedido.mp_pagamento_id is distinct from p_mp_pagamento_id then
        v_aviso := format('Segundo pagamento aprovado (%s): a cliente pagou duas vezes. Devolver um no Mercado Pago.',
                          p_mp_pagamento_id);
      end if;
      v_resultado := 'pago_em_dobro';
    elsif p_valor_centavos <> v_pedido.total_centavos then
      v_aviso := format('Pagamento %s aprovado com valor diferente do pedido (%s centavos). Conferir no Mercado Pago.',
                        p_mp_pagamento_id, p_valor_centavos);
      v_resultado := 'valor_diferente';
    else
      -- Baixa de estoque. Se faltar, o pedido fica pago e a Rosangela é avisada.
      select string_agg(format('%s (%s g)', p.nome, p.peso_g), ', ') into v_falta
      from public.itens_pedido i join public.potes p on p.slug = i.slug and p.peso_g = i.peso_g
      where i.pedido_id = v_pedido.id and p.estoque is not null and p.estoque < i.quantidade;

      update public.potes p set estoque = greatest(p.estoque - i.quantidade, 0)
      from public.itens_pedido i
      where i.pedido_id = v_pedido.id and p.slug = i.slug and p.peso_g = i.peso_g and p.estoque is not null;

      update public.pedidos set situacao = 'pago', pago_em = now(), mp_pagamento_id = p_mp_pagamento_id
      where id = v_pedido.id;
      if v_falta is not null then v_aviso := 'Estoque acabou antes deste pedido: ' || v_falta; end if;
      v_resultado := 'pago';
    end if;

  elsif p_status in ('refunded', 'charged_back') then
    v_aviso := format('Pagamento %s %s pelo Mercado Pago.', p_mp_pagamento_id,
                      case p_status when 'refunded' then 'devolvido' else 'contestado' end);
    if v_pedido.mp_pagamento_id = p_mp_pagamento_id then
      update public.pedidos set situacao = 'cancelado' where id = v_pedido.id;
      v_aviso := v_aviso || ' Se os potes não saíram, acerte o estoque.';
      v_resultado := 'cancelado';
    else
      -- Não é o pagamento que quitou o pedido: só avisa.
      v_resultado := 'devolucao_extra';
    end if;

  else
    v_resultado := 'sem_efeito';
  end if;

  if v_aviso is not null then
    update public.pedidos set observacao_interna = concat_ws(E'\n', observacao_interna, v_aviso)
    where id = v_pedido.id;
  end if;

  update public.eventos_pagamento set pedido_id = v_pedido.id, resultado = v_resultado where id = v_evento;
  return v_resultado;
end $$;

revoke execute on function public.registrar_pagamento(text, text, text, int) from public, anon, authenticated;
grant execute on function public.registrar_pagamento(text, text, text, int) to service_role;

notify pgrst, 'reload schema';
